const functions = require('firebase-functions');

//admin.initializeApp(functions.config().firebase);
var apiKey = '45947182',
    apiSecret = '9b5f8da83b0b66a309c2dda52ab5e7fd542fdd3a';

var OpenTok = require('opentok'),
    opentok = new OpenTok(apiKey, apiSecret);

exports.createTokboxSession = appearanceSnap => {
    const appearance = appearanceSnap.val();
    console.info("calling createTokboxSession: " + appearance.talentDisplayName); 
    
    //var sessionOptions = { mediaMode:'routed', archiveMode: 'always' };
    var sessionOptions = { mediaMode:'relayed', archiveMode: 'never' };

    return opentok.createSession( sessionOptions,
      function(err, session) {
      var tokRef = appearanceSnap.ref.child('tokbox');
      if (err) {
          console.error("createSession err: ", err);  
          return tokRef.set( { error: err });
      } else {
        //console.log("createSession session: "+ session.sessionId);  
        var expires = new Date(new Date().getTime() + (15 * 60 * 1000));  // 15 minutes
        var tokenOptions = {
          role: "publisher",
          data: `talentDisplayName='${appearance.talentDisplayName}',appearanceId=${appearance.id},`,
          expireTime: expires.getTime() / 1000    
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

  exports.deleteTokboxSession = appearanceRef => {
    appearanceRef.child('tokbox').remove();
  }
// exports.pushTokboxSessionId = functions.database.ref('/meets/{subscriberId}/{publisherId}')
// .onWrite(event => {
//   // Grab the current value of what was written to the Realtime Database.
//   // const original = event.data.val();
//   console.log('meets ', event.params.subscriberId, event.params.subscriberId);
//   // You must return a Promise when performing asynchronous tasks inside a Functions such as
//   // writing to the Firebase Realtime Database.
//   return event.data.ref.child('tokbox_id').set('1_MX40NTk0NzE4Mn5-MTUwMzg2NzI5NTI2Nn50MnlTbVZ1dXNoRzJkdzhLWmNvVGtBTWJ-UH4');
// });