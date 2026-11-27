const mongoose = require('mongoose');
const Order = require('../models/Order');
const Dish = require('../models/Dish');
const Restaurant = require('../models/Restaurant');

// Cycle de vie : statuts autorisés après chaque statut (règle 8)
const TRANSITIONS = {
    en_attente: ['acceptee', 'annulee'],
    acceptee: ['en_preparation', 'annulee'],
    en_preparation: ['en_livraison'],
    en_livraison: ['livree'],
    livree: [],   // une commande livrée ne peut plus être modifiée (règle 9)
    annulee: []
};

// Créer une commande (client connecté, règle 2)
exports.createOrder = async (req, res) => {
    try {
        const { restaurant, articles, adresseLivraison, remarque, modePaiement } = req.body;

        // Au moins un article (règle 4)
        if (!restaurant || !Array.isArray(articles) || articles.length === 0 || !adresseLivraison) {
            return res.status(400).json({
                message: 'Informations de commande manquantes'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(restaurant)) {
            return res.status(400).json({ message: 'Restaurant invalide' });
        }

        const resto = await Restaurant.findById(restaurant);
        if (!resto || resto.statut !== 'valide') {
            return res.status(404).json({ message: 'Restaurant introuvable' });
        }
        if (!resto.isOpen) {
            return res.status(400).json({ message: 'Ce restaurant est fermé pour le moment' });
        }

        // Le nom et le prix viennent de la base, jamais d'Angular (règles 3 et 6)
        const lignes = [];
        for (const article of articles) {
            const quantite = Number(article.quantite);

            // Quantité >= 1 (règle 5)
            if (!Number.isInteger(quantite) || quantite < 1) {
                return res.status(400).json({ message: 'La quantité de chaque article doit être au moins 1' });
            }
            if (!mongoose.Types.ObjectId.isValid(article.plat)) {
                return res.status(400).json({ message: 'Plat invalide' });
            }

            const plat = await Dish.findById(article.plat);
            if (!plat || String(plat.restaurant) !== String(resto._id)) {
                return res.status(400).json({ message: "Un plat n'appartient pas à ce restaurant" });
            }
            if (!plat.disponible) {
                return res.status(400).json({ message: `Le plat « ${plat.nom} » n'est pas disponible` });
            }

            lignes.push({
                plat: plat._id,
                nom: plat.nom,
                quantite,
                prixUnitaire: plat.prix
            });
        }

        // Calcul du total côté serveur : Total = SousTotal + FraisLivraison
        const sousTotal = lignes.reduce((sum, l) => sum + l.prixUnitaire * l.quantite, 0);
        const fraisLivraison = resto.fraisLivraison || 0;
        const total = sousTotal + fraisLivraison;

        const order = new Order({
            client: req.user.id,
            restaurant: resto._id,
            articles: lignes,
            adresseLivraison,
            remarque,
            sousTotal,
            fraisLivraison,
            total,
            // Première version : paiement à la livraison uniquement
            modePaiement: modePaiement === 'en_ligne' ? 'en_ligne' : 'livraison'
        });

        const savedOrder = await order.save();

        res.status(201).json({
            message: 'Commande créée avec succès',
            order: savedOrder
        });

    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la création de la commande',
            error: error.message
        });
    }
};

// Consulter les commandes du client connecté
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ client: req.user.id })
            .populate('restaurant', 'nom')
            .sort({ createdAt: -1 });

        res.status(200).json(orders);

    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la récupération des commandes',
            error: error.message
        });
    }
};

// Consulter les commandes des restaurants du restaurateur (admin : toutes)
exports.getRestaurantOrders = async (req, res) => {
    try {
        const filter = {};

        if (req.user.role !== 'admin') {
            const mesRestaurants = await Restaurant.find({ owner: req.user.id }).select('_id');
            filter.restaurant = { $in: mesRestaurants.map((r) => r._id) };
        }

        // Filtres optionnels : ?statut=en_attente
        if (req.query.statut) filter.statut = req.query.statut;

        const orders = await Order.find(filter)
            .populate('client', 'nom prenom telephone')
            .populate('restaurant', 'nom')
            .sort({ createdAt: -1 });

        res.status(200).json(orders);

    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la récupération des commandes',
            error: error.message
        });
    }
};

// Détail d'une commande (client propriétaire, restaurateur du restaurant, ou admin)
exports.getOrderById = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'ID invalide' });
        }

        const order = await Order.findById(req.params.id)
            .populate('client', 'nom prenom telephone')
            .populate('restaurant', 'nom owner');

        if (!order) {
            return res.status(404).json({ message: 'Commande introuvable' });
        }

        const isClient = String(order.client._id) === String(req.user.id);
        const isOwner = String(order.restaurant.owner) === String(req.user.id);
        if (req.user.role !== 'admin' && !isClient && !isOwner) {
            return res.status(403).json({ message: 'Accès refusé à cette commande' });
        }

        res.status(200).json(order);

    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la récupération de la commande',
            error: error.message
        });
    }
};

// Modifier le statut d'une commande (restaurateur propriétaire ou admin)
exports.updateOrderStatus = async (req, res) => {
    try {
        const { statut } = req.body;

        if (!Order.STATUTS.includes(statut)) {
            return res.status(400).json({
                message: 'Statut invalide'
            });
        }

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: 'ID invalide' });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                message: 'Commande introuvable'
            });
        }

        // Un restaurateur ne modifie que les commandes de ses restaurants (règle 7)
        if (req.user.role !== 'admin') {
            const resto = await Restaurant.findById(order.restaurant).select('owner');
            if (!resto || String(resto.owner) !== String(req.user.id)) {
                return res.status(403).json({ message: 'Cette commande ne concerne pas vos restaurants' });
            }
        }

        // Respect du cycle de vie (règles 8 et 9)
        if (!TRANSITIONS[order.statut].includes(statut)) {
            return res.status(400).json({
                message: `Impossible de passer de « ${order.statut} » à « ${statut} »`
            });
        }

        order.statut = statut;
        await order.save();

        res.status(200).json({
            message: 'Statut modifié avec succès',
            order
        });

    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la modification du statut',
            error: error.message
        });
    }
};
