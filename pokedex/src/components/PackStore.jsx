import { useState, useContext } from 'react';
import { LanguageContext } from '../context/LanguageContext';

const PACKS = [
  {
    id: 'sv-151',
    title: 'Sobre de Scarlet & Violet 151 (10 cartas)',
    titleEn: 'Scarlet & Violet 151 Booster Pack (10 cards)',
    price: 5990,
    description: 'Expansión especial de los 151 Pokémon originales de Kanto.',
    descriptionEn: 'Special expansion featuring the original 151 Kanto Pokémon.',
    badge: 'Popular',
  },
  {
    id: 'crown-zenith',
    title: 'Sobre de Crown Zenith (10 cartas)',
    titleEn: 'Crown Zenith Booster Pack (10 cards)',
    price: 6490,
    description: 'Incluye posibilidad de cartas Galarian Gallery holographics.',
    descriptionEn: 'Chance to pull holographic Galarian Gallery cards.',
    badge: 'Edición Especial',
  },
];

const PackStore = () => {
  const { language } = useContext(LanguageContext);
  const isEn = language === 'eng';

  const [loadingId, setLoadingId] = useState(null);
  const [paymentResult, setPaymentResult] = useState(() => {
  const params = new URLSearchParams(window.location.search);
  const status =
    params.get('payment_status') ||
    params.get('status') ||
    params.get('collection_status');
  const paymentId = params.get('payment_id') || params.get('collection_id');
  return status ? { status, paymentId } : null;
});

  const handleBuy = async (pack) => {
    setLoadingId(pack.id);
    try {
      const response = await fetch('http://localhost:3000/create-preference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: pack.title,
          price: pack.price,
          quantity: 1,
        }),
      });

      const data = await response.json();

      if (data.init_point) {
        // Checkout Pro ( Sandbox with credentials TEST)
        window.location.assign(data.init_point);
      } else {
        alert(isEn ? 'Could not start payment.' : 'No se pudo iniciar el pago.');
      }
    } catch (error) {
      console.error('Error conectando con el backend:', error);
      alert(
        isEn
          ? 'Backend connection error. Make sure the Node.js server is running.'
          : 'Error al conectar con el backend. Verifica que el servidor Node.js esté corriendo.'
      );
    } finally {
      setLoadingId(null);
    }
  };

  const clearPaymentAlert = () => {
    setPaymentResult(null);
    window.history.replaceState({}, document.title, window.location.pathname);
  };

  return (
    <section className="w-full max-w-5xl mx-auto mt-8 p-6 bg-white rounded-lg shadow">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            {isEn ? 'Booster Pack Store' : 'Tienda de Sobres Pokémon TCG'}
          </h2>
          <p className="text-sm text-gray-500">
            {isEn
              ? 'Simulated checkout powered by Mercado Pago Sandbox'
              : 'Pago simulado integrado con Mercado Pago Sandbox'}
          </p>
        </div>
        <span className="text-xs font-semibold bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
          Mercado Pago Sandbox
        </span>
      </div>

      {/* Transaction Result */}
      {paymentResult && (
        <div
          className={`mb-6 p-4 rounded-lg border flex justify-between items-start gap-4 ${
            paymentResult.status === 'approved'
              ? 'bg-green-50 border-green-300 text-green-800'
              : paymentResult.status === 'pending'
              ? 'bg-yellow-50 border-yellow-300 text-yellow-800'
              : 'bg-red-50 border-red-300 text-red-800'
          }`}
        >
          <div>
            <h3 className="font-bold text-base">
              {paymentResult.status === 'approved'
                ? isEn
                  ? 'Simulated payment approved!'
                  : '¡Pago simulado aprobado con éxito!'
                : paymentResult.status === 'pending'
                ? isEn
                  ? 'Payment pending confirmation'
                  : 'Pago pendiente de confirmación'
                : isEn
                ? 'Payment rejected or cancelled'
                : 'Pago rechazado o cancelado'}
            </h3>
            <p className="text-sm mt-1">
              {isEn ? 'Status:' : 'Estado:'} <strong>{paymentResult.status}</strong>
              {paymentResult.paymentId && (
                <>
                  {' · '}ID: <strong>{paymentResult.paymentId}</strong>
                </>
              )}
            </p>
          </div>
          <button
            onClick={clearPaymentAlert}
            className="text-xs underline font-semibold cursor-pointer"
          >
            {isEn ? 'Close' : 'Cerrar'}
          </button>
        </div>
      )}

      {/* Pack Catalog */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PACKS.map((pack) => (
          <div
            key={pack.id}
            className="border border-gray-200 rounded-lg p-5 flex flex-col justify-between bg-slate-50"
          >
            <div>
              <div className="flex justify-between items-start gap-2 mb-2">
                <h3 className="text-lg font-bold text-gray-800">
                  {isEn ? pack.titleEn : pack.title}
                </h3>
                <span className="text-xs bg-red-100 text-red-700 font-semibold px-2 py-0.5 rounded">
                  {pack.badge}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                {isEn ? pack.descriptionEn : pack.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <span className="text-xl font-extrabold text-gray-900">
                ${pack.price.toLocaleString('es-CL')} CLP
              </span>
              <button
                onClick={() => handleBuy(pack)}
                disabled={loadingId === pack.id}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold px-4 py-2 rounded-lg text-sm transition-colors cursor-pointer"
              >
                {loadingId === pack.id
                  ? isEn
                    ? 'Redirecting...'
                    : 'Redirigiendo...'
                  : isEn
                  ? 'Pay with Mercado Pago'
                  : 'Pagar con Mercado Pago'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default PackStore;