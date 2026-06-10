import './globals.css';
import { CartProvider } from '@/context/CartContext';
import CartDrawer from '@/components/CartDrawer'; // Yahan humne naya component import kiya hai
import React from 'react';

export const metadata = {
  title: 'Renew Hair & Beauty',
  description: 'Premium organic products',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
       <head>
  <link rel="manifest" href="/manifest.json" />
  <link rel="apple-touch-icon" href="/renew-logo.png" />
  <meta name="theme-color" content="#0F4C36" />
</head>
      <body>
       
        <CartProvider>
          <CartDrawer /> {/* Drawer yahan add kar diya, yeh ab poori app mein active rahega */}
          {children}
        </CartProvider>
      </body>
    </html>
  );
}