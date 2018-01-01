const functions = require('firebase-functions');
const admin = require('firebase-admin');

var express = require('express');
var cors = require('cors');
var app = express();
app.use(cors({ origin: true }));

// Add middleware to authenticate requests
//app.use(myMiddleware);

// build multiple CRUD interfaces:
// app.get('/:id', (req, res) => res.send(Widgets.getById(req.params.id)));
// app.post('/', (req, res) => res.send(Widgets.create()));
// app.put('/:id', (req, res) => res.send(Widgets.update(req.params.id, req.body)));
// app.delete('/:id', (req, res) => res.send(Widgets.delete(req.params.id)));
// app.get('/', (req, res) => res.send(Widgets.list()));

app.get('/talent/', (req,res) => {
    var ref = admin.database().ref(`/talent/`); 
    ref.once('value').then(function(snap) {
        res.status(200).send(snap.val());
    }).catch(function(err) {
        console.error(err.message);
        res.status(err.code || 500).send(err);
    });
});

app.get('/talent/:id', (req, res) => {
    const talentId = req.params.id;

    var ref = admin.database().ref(`/talent/${talentId}`); 
    ref.once('value').then(function(snap) {
        res.status(200).send(snap.val());
    }).catch(function(err) {
        console.error(err.message);
        res.status(err.code || 500).send(err);
    });
});

module.exports = function(exports) {
    exports.talent = functions.https.onRequest(app);
}

