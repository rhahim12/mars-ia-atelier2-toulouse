import React from 'react';
import {
  Html,
  Body,
  Head,
  Heading,
  Hr,
  Container,
  Preview,
  Section,
  Text,
} from '@react-email/components';

export const WelcomeEmail = ({ email }) => {
  return React.createElement(
    Html,
    null,
    React.createElement(Head),
    React.createElement(Preview, null, "Bienvenue sur Mars.AI !"),
    React.createElement(
      Body,
      { style: main },
      React.createElement(
        Container,
        { style: container },
        React.createElement(Heading, { style: h1 }, "Bienvenue dans l'aventure Mars.AI !"),
        React.createElement(
          Text,
          { style: text },
          "Bonjour,",
          React.createElement("br"),
          "Merci d'avoir rejoint notre newsletter. Vous recevrez désormais les dernières actualités sur le festival et les avancées de l'intelligence artificielle dans le cinéma."
        ),
        React.createElement(Hr, { style: hr }),
        React.createElement(
          Text,
          { style: footer },
          "\u00A9 2026 Mars.AI Protocol. Inscrit avec : " + email
        )
      )
    )
  );
};

export default WelcomeEmail;

const main = {
  backgroundColor: '#050505',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: '0 auto',
  padding: '20px 0 48px',
  width: '580px',
};

const h1 = {
  color: '#ff4d00',
  fontSize: '24px',
  fontWeight: 'bold',
  padding: '0',
  margin: '30px 0',
};

const text = {
  color: '#ffffff',
  fontSize: '16px',
  lineHeight: '26px',
};

const hr = {
  borderColor: '#222',
  margin: '20px 0',
};

const footer = {
  color: '#8898aa',
  fontSize: '12px',
};
