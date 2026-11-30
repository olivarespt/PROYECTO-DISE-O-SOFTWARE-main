const express = require('express');
const cors = require('cors');
require('dotenv').config();
console.log('Token cargado:', process.env.MP_ACCESS_TOKEN);
const { MercadoPagoConfig, Preference } = require('mercadopago');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Initialize client of Mercadopago with access Token in .env file
const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN,
});

// 2. Endpoint for payment reference
app.post('/create-preference', async (req, res) => {
  try {
    const { title, price, quantity = 1 } = req.body;

    const preference = new Preference(client);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    const result = await preference.create({
      body: {
        items: [
          {
            title: title,
            quantity: Number(quantity),
            unit_price: Number(price),
            currency_id: 'CLP',
          },
        ],
        back_urls: {
          success: `${frontendUrl}/?payment_status=approved`,
          failure: `${frontendUrl}/?payment_status=rejected`,
          pending: `${frontendUrl}/?payment_status=pending`,
        },
        auto_return: 'approved',
      },
    });

    
    res.json({
      id: result.id,
      init_point: result.init_point,
      sandbox_init_point: result.sandbox_init_point,
    });
  } catch (error) {
    console.error('Error creando preferencia:', error);
    res.status(500).json({ error: 'No se pudo generar la preferencia de pago' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend Pokédex corriendo en http://localhost:${PORT}`);
});