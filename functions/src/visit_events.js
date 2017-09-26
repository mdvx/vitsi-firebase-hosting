const functions = require('firebase-functions');
const notifications = require('./visit_notifications');
const wrap_tokbox = require('./visit_tokbox');
module.exports = function(exports) {
  exports.onEventCreate = functions.database.ref('/events/{eventId}').onCreate(event => {
    const liveEventSnap = event.data.current;

    // if (liveEventSnap.hasChild('isLive')) {
    //   if (!liveEventSnap.hasChild('tokbox')) {  // avoid recursive call
    //     return wrap_tokbox.createTokboxSession(liveEventSnap);
    //   }    
    // }
  });

  exports.onEventLive = functions.database.ref('/events/{eventId}/isLive').onWrite( event => {
    //const isLiveSnap = event.data.current; 
    const isLive = event.data.val();
    //console.log("isLive: ", isLive);
    if (isLive) {
      var eventRef = event.data.ref.parent;
      //console.log("eventRef: ", eventRef);

      return eventRef.once('value').then( function(liveEventSnap) {
        //console.log("liveEventSnap: ", liveEventSnap.val());
        wrap_tokbox.createTokboxSession(liveEventSnap);
      });
    }
  })
  exports.onVisitCreate = functions.database.ref('/events/{eventId}/visits/{visitId}').onWrite(event => {
    const visitSnap = event.data.current;
    const visitData = visitSnap.val();
    const eventId = event.eventId;
    //const talentId = event.talentId;
    const visitId = event.visitId;
    const visitorId = visitData.visitId;

    return functions.database.ref(event.data.ref.parent.parent).once('value').then( function(eventSnap) {
      const talentId = eventSnap.val().talentId;
      functions.database.ref(`/users/${talentId}`).once('value').then( function(talentSnap) {
        notifications.notifyTalentOnline(talentSnap.val());
      });
    });
  });

  exports.deleteOldLiveEvents =event => {
    var ref = event.data.ref.parent; // reference to the items
    var now = Date.now();
    var cutoff = now - 1 * 60 * 60 * 1000;
    var oldItemsQuery = ref.orderByChild('created').endAt(cutoff);
    return oldItemsQuery.once('value', function(snapshot) {
      // create a map with all children that need to be removed
      var updates = {};
      snapshot.forEach(function(child) {
        updates[child.key] = null
      });
      // execute all updates in one go and return the result to end the function
      return ref.update(updates);
    });
  };
}