const functions = require('firebase-functions');
const jwt = require('jsonwebtoken');
const uuidv4 = require('uuid/v4');

var OpenTok = require('opentok'),
    opentok = new OpenTok( functions.config().opentok.api_key, 
                           functions.config().opentok.api_secret);

// to configure server use:
// firebase functions:config:set opentok.api_key='000000000' opentok.api_secret='0000000000000000000000000000000000000000000000'

exports.createSession = (appearance, callback) => {
    if (appearance == null) {
       console.error(new Error("createSession appearance is null"));  
       return;
    }

    //console.log("createSession: appearance.id=" + appearance.id); 
    
    var sessionOptions = { mediaMode:'routed', archiveMode: 'manual' };
    if (appearance.autoArchive)
        sessionOptions.archiveMode = 'always';

    //console.log(`createSession: sessionOptions= ${sessionOptions}`); 

    return opentok.createSession( sessionOptions, function(err, session) {
        //console.log("createSession session: "+ session.sessionId);  
        var expires = new Date().getTime() + (60 * 60 * 1000);  // 60 minutes from now in milliseconds
        var tokenOptions = {
            //role: "publisher",
            role: 'moderator',          // lets make talent moderators
            data: `{"appearanceId":"${appearance.id}","talentDisplayName":"${appearance.talentDisplayName}"}`,   // Max 1024 char string
            expireTime: expires / 1000  // in seconds
        };

        const token = session.generateToken(tokenOptions);
        //console.log(`createSession: got session/token: ${session.sessionId}/${token}`);

        return jwt.sign( {
            iss: functions.config().opentok.api_key, 
            iat: Math.floor(Date.now() / 1000) - 30,    // 30 second wiggle time
            exp: expires / 1000,              // expire webToken and session token at same time
            ist: 'project',
            jti: uuidv4()
        }, functions.config().opentok.api_secret, {algorithm:'HS256'}, function(err, webToken) {
            //console.log("createSession: jwt.sign");  
            var tokbox;

            if (err) {
                console.error(new Error("createSession: jwt err:"), err);
                tokbox = { 
                    appearanceId: appearance.id,
                    talentId: appearance.talentId,
                    talentDisplayName: appearance.talentDisplayName,
                    talentImageUrl: appearance.talentImageUrl,
                    sessionId: session.sessionId, 
                    token: token, 
                    error: err,
                    expireString: new Date(expires),
                    expireTime: expires
                };
            } else {
                //console.log(`createSession: jwt webToken for: ${appearance.id}`);
                tokbox = { 
                    appearanceId: appearance.id,
                    talentId: appearance.talentId,
                    talentDisplayName: appearance.talentDisplayName,
                    talentImageUrl: appearance.talentImageUrl,
                    sessionId: session.sessionId, 
                    token: token,               // Used to connect tokbox sessions
                    restToken: webToken,       // Used to control archives vis tokbox REST calls
                    expireString: new Date(expires),
                    expireTime: expires
                };
            }
            
            if (callback) {
                // console.log(`createSession: calling callback`);
                callback(tokbox);
            }
        });
    });
};
exports.forceDisconnect = functions.https.onRequest( (req, res) => {
        opentok.forceDisconnect(req.query.sessionId, req.query.connectionId, function(error) {
            if (error)
                res.status(error.code || 500).send(error);
            else 
                res.status(200).send("OK");
        });
    }
);
exports.deleteTokboxSession = appearanceRef => {
    console.log("deleteTokboxSession");
    appearanceRef.child('tokbox').remove();
};
exports.getArchive = (archiveId, callback) => {
    opentok.getArchive(archiveId, callback);
};
exports.startArchive = (sessionId, callback) => {
    opentok.startArchive(sessionId, {}, callback);
};
exports.stopArchive = (archiveId,callback) => {
    opentok.stopArchive(archiveId, callback);
};
exports.listArchives = (sessionId, callback) => {
    opentok.listArchives({ sessionId: sessionId }, callback);  
};


