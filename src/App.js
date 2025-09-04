
import { useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_KEY);

const livros = [
  { id: "1", titulo: "Ação Humana - Ludwig von Mises", preco: 5990, capa: "/imagens/acao-humana.jpg" },
  { id: "2", titulo: "As 48 Leis do Poder - Robert Greene", preco: 4990, capa: "/imagens/48-leis.jpg" },
  { id: "3", titulo: "Pai Rico Pai Pobre - Robert Kiyosaki", preco: 3990, capa: "/imagens/pai-rico.jpg" },
  { id: "4", titulo: "O Príncipe - Maquiavel", preco: 2990, capa: "/imagens/o-principe.jpg" },
];

function Loja() {
  const [carrinho, setCarrinho] = useState([]);
  const adicionarAoCarrinho = (livro) => setCarrinho([...carrinho, livro]);
  const removerDoCarrinho = (index) => setCarrinho(carrinho.filter((_, i) => i !== index));
  const total = carrinho.reduce((acc, livro) => acc + livro.preco, 0);

  const finalizarCompra = async () => {
    const stripe = await stripePromise;
    const { error } = await stripe.redirectToCheckout({
      lineItems: carrinho.map(l => ({
        price_data: {
          currency: "brl",
          product_data: { name: l.titulo },
          unit_amount: l.preco,
        },
        quantity: 1,
      })),
      mode: "payment",
      locale: "pt-BR",
      successUrl: window.location.origin + "/sucesso",
      cancelUrl: window.location.origin + "/cancelado",
    });
    if(error) alert(error.message);
  }

  return (
    <div className="min-h-screen p-6 bg-gray-100">
      <h1 className="text-3xl font-bold mb-6">📚 Minha Livraria Digital</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {livros.map(l => (
          <div key={l.id} className="bg-white p-4 shadow rounded flex flex-col items-center">
            <img src={l.capa} className="w-40 h-56 mb-4 rounded" />
            <h2 className="text-lg font-semibold mb-2 text-center">{l.titulo}</h2>
            <p className="text-green-600 font-bold mb-3">R$ {(l.preco/100).toFixed(2)}</p>
            <button onClick={() => adicionarAoCarrinho(l)} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Adicionar ao Carrinho</button>
          </div>
        ))}
      </div>

      <div className="mt-10 bg-white p-6 rounded shadow">
        <h2 className="text-xl font-bold mb-4">🛒 Carrinho</h2>
        {carrinho.length === 0 ? <p>Seu carrinho está vazio.</p> : (
          <>
            <ul>
              {carrinho.map((l, i) => (
                <li key={i} className="flex justify-between mb-2">
                  <span>{l.titulo}</span>
                  <button onClick={() => removerDoCarrinho(i)} className="text-red-500">Remover</button>
                </li>
              ))}
            </ul>
            <p className="font-bold mt-2">Total: R$ {(total/100).toFixed(2)}</p>
            <button onClick={finalizarCompra} className="mt-4 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700">Finalizar Compra</button>
          </>
        )}
      </div>
    </div>
  );
}

function Sucesso() {
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center">
      <h1 className="text-3xl font-bold text-green-600">✅ Compra Concluída!</h1>
      <p className="mt-4">Obrigado pela compra! Você receberá seu livro digital.</p>
      <Link to="/" className="mt-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Voltar à Loja</Link>
    </div>
  )
}

function Cancelado() {
  return (
    <div className="flex flex-col items-center justify-center h-screen text-center">
      <h1 className="text-3xl font-bold text-red-600">❌ Pagamento Cancelado</h1>
      <p className="mt-4">Houve um problema com seu pagamento. Tente novamente.</p>
      <Link to="/" className="mt-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Voltar à Loja</Link>
    </div>
  )
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Loja />} />
        <Route path="/sucesso" element={<Sucesso />} />
        <Route path="/cancelado" element={<Cancelado />} />
      </Routes>
    </Router>
  )
}
