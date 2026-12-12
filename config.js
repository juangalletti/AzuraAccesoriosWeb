// ===== Configuración de Azura (la usan la tienda y el panel admin) =====

// Datos de Supabase: Project Settings → API Keys / Data API.
// La clave "anon" / "publishable" es pública por diseño; NUNCA pongas acá la "service_role" / "secret".
const SUPABASE_URL = "https://kzzflxqonistdcpgnjkm.supabase.co";
const SUPABASE_KEY = "sb_publishable_-VtCfa0IoKlcB31UBqUtzQ_lOOrDTcT";

const WHATSAPP_NUMBER = "5492995131264"; // 299 513-1264 (formato internacional: 54 9 + área + número)
// Envío gratis a partir de estos montos
const FREE_SHIPPING_NEUQUEN = 20000;   // Neuquén
const FREE_SHIPPING_PAIS = 60000;      // resto del país

// Promo por monto de compra (subtotal del carrito).
// Rige entre "from" y "until" (hora de Argentina) y se apaga sola. Para cortarla antes: enabled: false.
const PROMO = {
  enabled: true,
  from: "2026-12-01T00:00:00-03:00",
  until: "2027-01-01T00:00:00-03:00",  // todo diciembre
  untilText: "todo diciembre",
  name: "Promo diciembre",
  tiers: [                   // de mayor a menor monto
    { min: 50000, pct: 30 }, // desde $50.000: 30% OFF
    { min: 30000, pct: 20 }  // desde $30.000: 20% OFF
  ],
  get active() {
    const now = Date.now();
    return this.enabled && now >= Date.parse(this.from) && now < Date.parse(this.until);
  }
};
// Texto corto de la promo, ej. "20% OFF desde $30.000 · 30% OFF desde $50.000"
const promoText = () => [...PROMO.tiers].reverse().map(t => `${t.pct}% OFF desde ${money(t.min)}`).join(" · ");

// code: prefijo del código de producto (ej. COL-28)
const CATEGORIES = [
  { id: "collares", name: "Collares", code: "COL" },
  { id: "aretes", name: "Aros", code: "ARO" },
  { id: "anillos", name: "Anillos", code: "ANI" },
  { id: "pulseras", name: "Pulseras", code: "PUL" },
  { id: "pelo", name: "Para el pelo", code: "PEL" },
  { id: "joyeros", name: "Joyeros", code: "JOY" }
];

// Código único de cada producto: prefijo de la categoría + número de producto (ej. COL-28)
const productCode = (category, id) =>
  `${CATEGORIES.find(c => c.id === category)?.code ?? "AZ"}-${id}`;

// El primero es el predeterminado
const MATERIALS = [
  { id: "acero", name: "Acero blanco" },
  { id: "plata", name: "Plata" }
];
const materialName = id => (MATERIALS.find(m => m.id === id) ?? MATERIALS[0]).name;

const STOCK_STATES = [
  { id: "disponible", name: "Disponible" },
  { id: "ultimas", name: "Últimas unidades" },
  { id: "agotado", name: "Agotado" }
];

const PHOTO_BUCKET = "productos";

const db = SUPABASE_URL && SUPABASE_KEY && window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
  : null;

const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => "$" + Number(n).toLocaleString("es-AR");

// Fila de la base de datos → producto de la tienda
const fromRow = r => ({
  id: r.id, name: r.name, cat: r.category, price: r.price,
  oldPrice: r.old_price || undefined, badge: r.badge || undefined,
  img: r.image_url || undefined, desc: r.description || "",
  visible: r.visible, order: r.sort_order,
  stock: r.stock_status || "disponible",  // disponible | ultimas | agotado
  material: r.material || MATERIALS[0].id // acero | plata
});
