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

exports.onCreateLiveEvent = functions.database.ref('/events/live/{talentId}')
.onCreate(event => {
  const liveEventSnap = event.data.current;

  if (!liveEventSnap.hasChild('tokbox')) {  // avoid recursive call
    return createTokboxSession(liveEventSnap);
  }    
});

function createTokboxSession(eventSnap) {
  const eventData = eventSnap.val();
  console.info("calling createTokboxSession: " + eventData.talentName);  
  return opentok.createSession(function(err, session) {
    var tokRef = eventSnap.ref.child('tokbox');
    if (err) {
        console.log("createSession err: "+ err);  
        return tokRef.set( { error: err });
    } else {
      var expires = new Date(new Date().getTime() + (15 * 60 * 1000));  // 15 minutes
      var tokenOptions = {
        role: "publisher",
        data: "talentId="+eventData.talentId,
        expireTime: expires.getTime() / 1000    // expires in 5 minutes
      };

      var token = session.generateToken(tokenOptions);
      console.log(`createSession got session/token: ${session.sessionId}/${token}`);

      return tokRef.set( { 
        sessionId: session.sessionId, 
        token: token, 
        expireTime: expires.toLocaleString()
      });
    }
  });
}

exports.onCreateVisit = functions.database.ref('/events/live/{talentId}/visits/{visitId}')
.onCreate(event => {
  const visitSnap = event.data.current;
  const visitData = visitSnap.val();
  const talentId = event.talentId;
  const visitId = event.visitId;
  const visitorId = visitData.visitId;
  
  return functions.database.ref(`/users/${talentId}`).once('value').then( function(snaphot) {
    notifyTalentOnline(snaphot.val());
  });
});

function notifyTalentOnline(talent) {
  return sendNotificationToTopic('talent_start_event',"Visit now online",talent.name);
}  
function sendNotificationToTopic(topic,title,body) {
  const payload = {
    data: {
        message: title
    },
    notification: {
        title: title,
        body: body
        //icon: receiver.photoURL
    }
  };

  return admin.messaging().sendToTopic(topic,payload)
    .then(function (response) {
        console.log("Successfully sent message:", response);
    })
    .catch(function (error) {
        console.log("Error sending message:", error);
    });
}