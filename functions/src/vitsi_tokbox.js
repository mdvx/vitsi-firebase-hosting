const functions = require('firebase-functions');
const jwt = require('jsonwebtoken');
const uuidv4 = require('uuid/v4');

//admin.initializeApp(functions.config().firebase);
var API_KEY = '45947182',
    API_SECRET = '9b5f8da83b0b66a309c2dda52ab5e7fd542fdd3a';

var OpenTok = require('opentok'),
    opentok = new OpenTok(API_KEY, API_SECRET);

exports.createTokboxSession = (appearanceSnap, callback) => {
    const appearance = appearanceSnap.val();
    if (appearance == null) {
       console.error("createTokboxSession appearance is null");  
       return;
    }

    console.info("called createTokboxSession: " + appearance.id); 
    
    //var sessionOptions = { mediaMode:'routed', archiveMode: 'always' };
    var sessionOptions = { mediaMode:'routed', archiveMode: 'manual' };

    return opentok.createSession( sessionOptions, function(err, session) {
        //console.log("createSession session: "+ session.sessionId);  
        var expires = new Date(new Date().getTime() + (60 * 60 * 1000));  // 60 minutes from now in milliseconds
        var tokenOptions = {
            //role: "publisher",
            role: 'moderator',          // lets make talent moderators
            data: `{talentDisplayName:'${appearance.talentDisplayName}',appearanceId:'${appearance.id}'}`,   // Max 1024 char string
            expireTime: expires.getTime() / 1000  // in seconds
        };

        const token = session.generateToken(tokenOptions);
        //console.log(`createSession got session/token: ${session.sessionId}/${token}`);

        return jwt.sign( {
            iss: API_KEY, 
            iat: Math.floor(Date.now() / 1000) - 30,    // 30 second wiggle time
            exp: expires.getTime() / 1000,              // expire webToken and session token at same time
            ist: 'project',
            jti: uuidv4()
        }, API_SECRET, {algorithm:'HS256'}, function(err, webToken) {
            //console.log("jwt.sign");  
            var tokbox;

            if (err) {
                console.error("jwt err: "+err);
                tokbox = { 
                    appearanceId: appearance.id,
                    talentId: appearance.talentId,
                    talentDisplayName: appearance.talentDisplayName,
                    talentImageUrl: appearance.talentImageUrl,
                    sessionId: session.sessionId, 
                    token: token, 
                    error: err,
                    expireString: expires,
                    expireTime: expires.getTime()
                };
            } else {
                //console.log("jwt webToken for: "+appearance.id);
                tokbox = { 
                    appearanceId: appearance.id,
                    talentId: appearance.talentId,
                    talentDisplayName: appearance.talentDisplayName,
                    talentImageUrl: appearance.talentImageUrl,
                    sessionId: session.sessionId, 
                    token: token,               // Used to connect tokbox sessions
                    restToken: webToken,       // Used to control archives vis tokbox REST calls
                    expireString: expires,
                    expireTime: expires.getTime()
                };
            }
            
            if (callback)
                callback(tokbox);
        });
    });
}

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
}
exports.getArchive = (archiveId, callback) => {
    opentok.getArchive(archiveId, callback);
}
exports.startArchive = (sessionId, callback) => {
    opentok.startArchive(sessionId, {}, callback);
}
exports.stopArchive = (archiveId,callback) => {
    opentok.stopArchive(archiveId, callback);
}
exports.listArchives = (callback) => {
    opentok.listArchives({ count:10}, callback);  
}


