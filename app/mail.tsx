import * as React from 'react';
import { Html } from '@react-email/html';
import { Button } from '@react-email/button';



////////// MAILER SEND SETUP

import { render } from '@react-email/render';
import { MailerSend, EmailParams, Sender, Recipient } from "mailersend";




export function Email(props) {
    const { url } = props;

    return (
        <Html lang="en">
            <Button href={url}>Click me</Button>
        </Html>
    );
}


const mailerSend = new MailerSend({
    apiKey: process.env.MAILERSEND_API_KEY || '',
});

const emailHtml = render(<Email url="https://example.com" />);

const sentFrom = new Sender("you@yourdomain.com", "Your name");
const recipients = [
    new Recipient("your@client.com", "Your Client")
];

const emailParams = new EmailParams()
    .setFrom(sentFrom)
    .setTo(recipients)
    .setSubject("This is a Subject")
    .setHtml(emailHtml)

mailerSend.email.send(emailParams);