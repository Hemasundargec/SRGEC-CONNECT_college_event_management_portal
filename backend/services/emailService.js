const nodemailer = require('nodemailer');

const sendRegistrationEmail = async (details) => {
  const {
    email,
    studentName,
    registrationId,
    eventName,
    date,
    time,
    venue,
    coordinatorName,
    coordinatorPhone
  } = details;

  const emailSubject = 'Registration Successful - CampusConnect';
  const emailBody = `
Hello ${studentName},

Your registration has been successfully completed.

Registration Details:
------------------------------------------
Registration ID   : ${registrationId}
Student Name      : ${studentName}
Department        : ${details.department || 'N/A'}
Event Name        : ${eventName}
Date              : ${date}
Time              : ${time}
Venue             : ${venue}
Coordinator Name  : ${coordinatorName}
Coordinator Phone : ${coordinatorPhone}
------------------------------------------

Thank you for registering.

Regards,
CampusConnect Team
  `;

  console.log('\n==================================================');
  console.log('📬  AUTOMATED EMAIL SENT (CampusConnect Logger)');
  console.log(`To      : ${email}`);
  console.log(`CC      : hemasundararaogdg@gmail.com`);
  console.log(`Subject : ${emailSubject}`);
  console.log('Body    :');
  console.log(emailBody);
  console.log('==================================================\n');

  // Attempt actual email delivery via Nodemailer if configurations are valid
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: `"CampusConnect" <${process.env.EMAIL_USER}>`,
      to: email,
      cc: 'hemasundararaogdg@gmail.com',
      subject: emailSubject,
      text: emailBody
    };

    // Only attempt real mail delivery if email is not the mock placeholder
    if (process.env.EMAIL_PASS !== 'mockpassword' && process.env.EMAIL_USER !== 'campusconnect.college@gmail.com') {
      await transporter.sendMail(mailOptions);
      console.log(`Email successfully delivered to ${email}`);
    } else {
      console.log('SMTP configured with mock parameters. Actual email sending skipped (logged above).');
    }
  } catch (error) {
    console.error('Nodemailer failed to send email. Falling back to local logging. Error:', error.message);
  }

  return true;
};

module.exports = {
  sendRegistrationEmail
};
