const functions = require('firebase-functions');
const notifications = require('./visit_notifications');
const wrap_tokbox = require('./visit_tokbox');

exports.onCreateLiveEvent = event => {
  const liveEventSnap = event.data.current;

  if (!liveEventSnap.hasChild('tokbox')) {  // avoid recursive call
    return wrap_tokbox.createTokboxSession(liveEventSnap);
  }    
};

exports.onCreateVisit = event => {
  const visitSnap = event.data.current;
  const visitData = visitSnap.val();
  const talentId = event.talentId;
  const visitId = event.visitId;
  const visitorId = visitData.visitId;
  
  return functions.database.ref(`/users/${talentId}`).once('value').then( function(snaphot) {
    notifications.notifyTalentOnline(snaphot.val());
  });
};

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