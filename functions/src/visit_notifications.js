function notifyTalentOnline(talent) {
    return sendNotificationToTopic('talent_start_appearance',"Visit now online",talent.name);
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