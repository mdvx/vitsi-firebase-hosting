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

var apiKey = '45947182',
apiSecret = '9b5f8da83b0b66a309c2dda52ab5e7fd542fdd3a';

var OpenTok = require('opentok'),
opentok = new OpenTok(apiKey, apiSecret);

// exports.pushTokboxSessionId = functions.database.ref('/meets/{subscriberId}/{publisherId}')
// .onWrite(event => {
//   // Grab the current value of what was written to the Realtime Database.
//   // const original = event.data.val();
//   console.log('meets ', event.params.subscriberId, event.params.subscriberId);
//   // You must return a Promise when performing asynchronous tasks inside a Functions such as
//   // writing to the Firebase Realtime Database.
//   return event.data.ref.child('tokbox_id').set('1_MX40NTk0NzE4Mn5-MTUwMzg2NzI5NTI2Nn50MnlTbVZ1dXNoRzJkdzhLWmNvVGtBTWJ-UH4');
// });

exports.notifyNewEvent2 = functions.database.ref('/events/live/{talentId}')
.onWrite(event => {
  const eventSnap = event.data.current;
  const eventData = eventSnap.val();
  const talentId = eventData.talentId;

  const getInstanceIdPromise = admin.database().ref(`/users/${talentId}`).once('value');
  
  console.info("calling createSession: " + talentId);  
  const addTokboxPromise = opentok.createSession(function(err, session) {
    if (err) {
        console.log("createSession: "+ err);  
        return eventSnap.ref.child('tokbox').set( { 
          sessionId: session.sessionId, 
          error: err
        });
    } 
    
    console.log("got sessionId: " +session.sessionId);
    
    var expireDate = new Date(new Date().getTime() + (5 * 60 * 1000));
    var tokenOptions = {
      role: "publisher",
      data: "talentId="+talentId,
      expireTime: expireDate.getTime() / 1000    // expires in 5 minutes
    };
    
    var token = session.generateToken();
    console.log("got token: " +token);

    var promises = [getInstanceIdPromise,addTokboxPromise];
    if (!eventSnap.hasChild('tokbox')) {
      var prom = eventSnap.ref.child('tokbox').set( { 
        sessionId: session.sessionId, 
        token: token, 
        expireTime: expireDate.toLocaleString()
        //options: tokenOptions
      });
      // promises.add(prom);
    }
  });

  return Promise.all([getInstanceIdPromise,addTokboxPromise]).then(results => {
      //const instanceId = results[0].val();
      const talent = results[0].val();
      //const receiver = results[1];
      console.log('notifying topic about ' + eventData.eventId + ' from ' + talent.name);

      const payload = {
          data: {
              message: "message data"
          },
          notification: {
              title: "Visit now online",
              body: talent.name,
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
