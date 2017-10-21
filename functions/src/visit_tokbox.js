const functions = require('firebase-functions');
const jwt = require('jsonwebtoken');
const uuidv4 = require('uuid/v4');

//admin.initializeApp(functions.config().firebase);
var apiKey = '45947182',
    apiSecret = '9b5f8da83b0b66a309c2dda52ab5e7fd542fdd3a';

var OpenTok = require('opentok'),
    opentok = new OpenTok(apiKey, apiSecret);

exports.createTokboxSession = appearanceSnap => {
  const appearance = appearanceSnap.val();
  console.info("calling createTokboxSession: " + appearance.talentDisplayName); 
  
  //var sessionOptions = { mediaMode:'routed', archiveMode: 'always' };
  var sessionOptions = { mediaMode:'routed', archiveMode: 'manual' };

  return opentok.createSession( sessionOptions,
    function(err, session) {
    var tokRef = appearanceSnap.ref.child('tokbox');
    if (err) {
        console.error("createSession err: ", err);  
        return tokRef.set( { error: err });
    } else {
      //console.log("createSession session: "+ session.sessionId);  
      var expires = new Date(new Date().getTime() + (60 * 60 * 1000));  //60 minutes
      var tokenOptions = {
        role: "publisher",
        data: `${appearance.id}`,  // Max 1024 char string
        expireTime: expires.getTime() / 1000    
      };

      var token = session.generateToken(tokenOptions);
      //console.log(`createSession got session/token: ${session.sessionId}/${token}`);

      jwt.sign( {
        iss: apiKey, 
        iat: Math.floor(Date.now() / 1000) - 30,    // 30 second wiggle time
        exp: Math.floor(Date.now() / 1000) + 300,   // should expire webToken and session token at same time
        ist: 'project',
        jti: uuidv4()
      }, apiSecret,{algorithm:'HS256'}, function(err, webToken) {

        if (err) {
          console.error("jwt err: "+err);
          return tokRef.set( { 
            appearanceId: appearance.id,
            talentId: appearance.talentId,
            talentDisplayName: appearance.talentDisplayName,
            talentImageUrl: appearance.talentImageUrl,
            sessionId: session.sessionId, 
            token: token, 
            error: err.message,
            expireTime: expires.toLocaleString()
          });
        } else {
          //console.log("jwt webToken: "+webToken);
          return tokRef.set( { 
            appearanceId: appearance.id,
            talentId: appearance.talentId,
            talentDisplayName: appearance.talentDisplayName,
            talentImageUrl: appearance.talentImageUrl,
            sessionId: session.sessionId, 
            token: token, 
            webToken: webToken,
            expireTime: expires.toLocaleString()
          });
        }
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

