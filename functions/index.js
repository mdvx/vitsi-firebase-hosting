const functions = require('firebase-functions');

const admin = require('firebase-admin');
admin.initializeApp(functions.config().firebase);

// // Create and Deploy Your First Cloud Functions
// // https://firebase.google.com/docs/functions/write-firebase-functions
//
// exports.helloWorld = functions.https.onRequest((request, response) => {
//  response.send("Hello from Firebase!");
// });

// Adds a message that welcomes new users into the chat.
exports.addWelcomeMessages = functions.auth.user().onCreate(event => {
  const user = event.data;
  console.log('A new user signed in for the first time.');
  const fullName = user.displayName || 'Anonymous';

  // Saves the new welcome message into the database
  // which then displays it in the FriendlyChat clients.
  return admin.database().ref('messages').push({
    name: 'Visit',
    photoUrl: '/images/firebase-logo.png', // Firebase logo
    text: `${fullName} signed in for the first time! Welcome!` // Using back-ticks.
  });
});

// Listens for new messages added to /messages/:pushId/original and creates an
// uppercase version of the message to /messages/:pushId/uppercase
// exports.makeUppercase = functions.database.ref('/messages/{pushId}/original')
// .onWrite(event => {
//   // Grab the current value of what was written to the Realtime Database.
//   const original = event.data.val();
//   console.log('Uppercasing', event.params.pushId, original);
//   const uppercase = original.toUpperCase();
//   // You must return a Promise when performing asynchronous tasks inside a Functions such as
//   // writing to the Firebase Realtime Database.
//   // Setting an "uppercase" sibling in the Realtime Database returns a Promise.
//   return event.data.ref.parent.child('uppercase').set(uppercase);
// });

exports.pushTokboxSessionId = functions.database.ref('/meets/{subscriberId}/{publisherId}')
.onWrite(event => {
  // Grab the current value of what was written to the Realtime Database.
  // const original = event.data.val();
  console.log('meets ', event.params.subscriberId, event.params.subscriberId);
  // You must return a Promise when performing asynchronous tasks inside a Functions such as
  // writing to the Firebase Realtime Database.
  // Setting an "uppercase" sibling in the Realtime Database returns a Promise.
  return event.data.ref.child('tokbox_id').set('1_MX40NTk0NzE4Mn5-MTUwMzg2NzI5NTI2Nn50MnlTbVZ1dXNoRzJkdzhLWmNvVGtBTWJ-UH4');
  //return event.data.ref.parent.child('uppercase').set(uppercase);
});
// CANT DO THIS As .info is not available
// exports.addPresence = functions.database.ref('.info/connected')
// .onWrite(event => {
    //console.log("makePresence");
    // Exit when the data is deleted.
    // if (!event.data.exists()) {
    //   return;
    // }
    // const original = event.data.val();

    // if (event.data.val()) {
    //   var usersRef = admin.database().ref('presence').child("marc");
    //   userRef.onDisconnect().remove();
    //   return userRef.set(true)
    //     .catch( error => { console.log("Error creating new user:", error); });
    // }
    // return event.data.ref.parent.child('uppercase').set(uppercase);
  // });
exports.notifyNewEvent = functions.database.ref('/events/{eventId}')
.onWrite(event => {
  const events_message = event.data.current.val();
  const talentId = events_message.talentId;
  //const receiverUid = message.to;
  const promises = [];

  // if (senderUid == receiverUid) {
  //     //if sender is receiver, don't send notification
  //     promises.push(event.data.current.ref.remove());
  //     return Promise.all(promises);
  // }

  const getInstanceIdPromise = admin.database().ref(`/users/${talentId}`).once('value');
  //const getReceiverUidPromise = admin.auth().getUser(receiverUid);

  return Promise.all([getInstanceIdPromise]).then(results => {
      //const instanceId = results[0].val();
      //const senderUid = message.from;
      //const receiver = results[1];
      console.log('notifying topic about ' + events_message.eventId + ' from ' + talentId);

      const payload = {
          data: {
              message: "message data"
          },
          notification: {
              title: "Visit now online",
              body: events_message.talentName,
              //icon: receiver.photoURL
          }
      };

      admin.messaging().sendToTopic("talent_start_event",payload)
          .then(function (response) {
              console.log("Successfully sent message:", response);
          })
          .catch(function (error) {
              console.log("Error sending message:", error);
          });
  });
});


