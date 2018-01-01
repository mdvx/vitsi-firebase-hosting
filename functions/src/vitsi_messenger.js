// // Create and Deploy Your First Cloud Functions
// // https://firebase.google.com/docs/functions/write-firebase-functions
//
// exports.helloWorld = functions.https.onRequest((request, response) => {
//  response.send("Hello from Firebase!");
// });
const functions = require('firebase-functions');
const admin = require('firebase-admin');

module.exports = function(exports) {
  // // Adds a message that welcomes new users into the chat.
  // exports.onUserCreate = functions.auth.user().onCreate(addWelcomeMessages);
  // function addWelcomeMessages(event) {
  //     const user = event.data;
  //     console.log('A new user signed in for the first time.');
  //     const fullName = user.displayName || 'Anonymous';
    
  //     // Saves the new welcome message into the database
  //     // which then displays it in the FriendlyChat clients.
  //     return admin.database().ref('messages').push({
  //       name: 'Vitsi',
  //       photoUrl: '/images/firebase-logo.png', // Firebase logo
  //       text: `${fullName} signed in for the first time! Welcome!` // Using back-ticks.
  //     });
  // };
}