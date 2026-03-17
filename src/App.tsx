/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Menu, 
  ArrowRight, 
  ChevronRight, 
  Star, 
  Heart, 
  Trash2, 
  ArrowLeft, 
  Share2, 
  Wine, 
  Utensils, 
  Flame, 
  Pizza,
  X,
  User,
  History,
  Settings,
  LogOut,
  Package,
  CreditCard,
  MapPin,
  Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Product, CartItem, PRODUCTS, UserProfile } from './types';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'catalog' | 'details' | 'cart' | 'checkout' | 'cellar' | 'profile' | 'register' | 'login' | 'club' | 'history' | 'regions' | 'blog' | 'shipping' | 'returns' | 'contact'>('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [savedWines, setSavedWines] = useState<string[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [profileTab, setProfileTab] = useState<'overview' | 'personal' | 'addresses' | 'payments' | 'notifications' | 'settings'>('overview');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem('vinovault_users');
    return saved ? JSON.parse(saved) : [];
  });

  const [registerForm, setRegisterForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const [loginForm, setLoginForm] = useState({
    email: '',
    password: ''
  });

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (registerForm.password !== registerForm.confirmPassword) {
      alert('As senhas não coincidem!');
      return;
    }

    const exists = registeredUsers.find(u => u.email.toLowerCase() === registerForm.email.toLowerCase());
    if (exists) {
      alert('Este e-mail já está cadastrado!');
      return;
    }

    const newUser: UserProfile = {
      firstName: registerForm.firstName,
      lastName: registerForm.lastName,
      email: registerForm.email,
      phone: registerForm.phone,
      password: registerForm.password
    };

    const updatedUsers = [...registeredUsers, newUser];
    setRegisteredUsers(updatedUsers);
    localStorage.setItem('vinovault_users', JSON.stringify(updatedUsers));
    
    setCurrentUser(newUser);
    setCurrentPage('home');
    alert('Cadastro realizado com sucesso!');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = registeredUsers.find(u => u.email === loginForm.email && u.password === loginForm.password);
    if (user) {
      setCurrentUser(user);
      setCurrentPage('home');
    } else {
      alert('E-mail ou senha incorretos!');
    }
  };

  const toggleSaveWine = (id: string) => {
    setSavedWines(prev => 
      prev.includes(id) ? prev.filter(wid => wid !== id) : [...prev, id]
    );
  };

  // Checkout Form State
  const [checkoutForm, setCheckoutForm] = useState({
    email: '',
    phone: '',
    address: '',
    paymentMethod: 'card' as 'card' | 'pix' | 'boleto'
  });

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const cartTotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);

  const getTypeLabel = (type: Product['type']) => {
    const labels: Record<Product['type'], string> = {
      'Red': 'Vinho Tinto',
      'White': 'Vinho Branco',
      'Rosé': 'Vinho Rosé',
      'Sparkling': 'Espumante',
      'Beer': 'Cerveja',
      'Spirit': 'Destilado',
      'Non-Alcoholic': 'Não Alcoólico',
      'Liqueur': 'Licor'
    };
    return labels[type];
  };

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return PRODUCTS;
    const query = searchQuery.toLowerCase();
    return PRODUCTS.filter(p => 
      p.name.toLowerCase().includes(query) || 
      p.region.toLowerCase().includes(query) || 
      p.type.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const navigateToDetails = (product: Product) => {
    setSelectedProduct(product);
    setCurrentPage('details');
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-background-light selection:bg-primary/20">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-background-light/80 backdrop-blur-md border-b border-primary/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div 
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => setCurrentPage('home')}
          >
            <span className="text-primary text-3xl font-bold italic tracking-tighter">Adega E&F</span>
          </div>
          
          <div className="hidden md:flex items-center space-x-12">
            <button onClick={() => setCurrentPage('home')} className={`font-medium transition-colors ${currentPage === 'home' ? 'text-primary' : 'hover:text-primary'}`}>Início</button>
            <button onClick={() => setCurrentPage('catalog')} className={`font-medium transition-colors ${currentPage === 'catalog' ? 'text-primary' : 'hover:text-primary'}`}>Catálogo</button>
            <button onClick={() => currentUser ? setCurrentPage('cellar') : setCurrentPage('login')} className={`font-medium transition-colors ${currentPage === 'cellar' ? 'text-primary' : 'hover:text-primary'}`}>Minha Adega</button>
            {currentUser ? (
              <button onClick={() => setCurrentPage('profile')} className={`font-medium transition-colors ${currentPage === 'profile' ? 'text-primary' : 'hover:text-primary'}`}>
                Olá, {currentUser.firstName}
              </button>
            ) : (
              <button onClick={() => setCurrentPage('login')} className={`font-medium transition-colors ${currentPage === 'login' ? 'text-primary' : 'hover:text-primary'}`}>Entrar</button>
            )}
          </div>

          <div className="flex items-center space-x-6">
            <button 
              className="p-2 hover:bg-primary/10 rounded-full transition-colors"
              onClick={() => setIsSearchOpen(true)}
            >
              <Search size={20} />
            </button>
            <button 
              className="p-2 hover:bg-primary/10 rounded-full transition-colors relative"
              onClick={() => setCurrentPage('cart')}
            >
              <ShoppingBag size={20} />
              {cart.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-primary text-white text-[10px] flex items-center justify-center rounded-full">
                  {cart.reduce((s, i) => s + i.quantity, 0)}
                </span>
              )}
            </button>
            <button className="md:hidden p-2" onClick={() => setIsMenuOpen(true)}>
              <Menu size={24} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            className="fixed inset-0 z-[60] bg-white p-6 md:hidden"
          >
            <div className="flex justify-between items-center mb-12">
              <span className="text-primary text-3xl font-bold italic tracking-tighter">Adega</span>
              <button onClick={() => setIsMenuOpen(false)}><X size={24} /></button>
            </div>
            <div className="flex flex-col space-y-8 text-2xl font-bold">
              <button onClick={() => { setCurrentPage('home'); setIsMenuOpen(false); }}>Início</button>
              <button onClick={() => { setCurrentPage('catalog'); setIsMenuOpen(false); }}>Catálogo</button>
              <button onClick={() => { currentUser ? setCurrentPage('cellar') : setCurrentPage('login'); setIsMenuOpen(false); }}>Minha Adega</button>
              {currentUser ? (
                <button onClick={() => { setCurrentPage('profile'); setIsMenuOpen(false); }}>Perfil</button>
              ) : (
                <button onClick={() => { setCurrentPage('login'); setIsMenuOpen(false); }}>Entrar</button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-background-dark/95 backdrop-blur-xl p-6"
          >
            <div className="max-w-4xl mx-auto pt-20">
              <div className="flex justify-between items-center mb-12">
                <h2 className="text-4xl font-bold text-white italic">O que você procura?</h2>
                <button onClick={() => { setIsSearchOpen(false); setSearchQuery(''); }} className="text-white/60 hover:text-white transition-colors">
                  <X size={32} />
                </button>
              </div>
              
              <div className="relative mb-12">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-primary" size={24} />
                <input 
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Pesquise por nome, região ou tipo de vinho..."
                  className="w-full bg-white/10 border border-white/20 rounded-2xl py-6 pl-16 pr-6 text-xl text-white outline-none focus:border-primary transition-all"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
                {searchQuery.trim() && filteredProducts.map(product => (
                  <div 
                    key={product.id} 
                    onClick={() => { navigateToDetails(product); setIsSearchOpen(false); setSearchQuery(''); }}
                    className="flex items-center gap-4 bg-white/5 p-4 rounded-xl hover:bg-white/10 cursor-pointer transition-all border border-white/5"
                  >
                    <img src={product.image} alt={product.name} className="w-16 h-16 object-contain bg-white rounded-lg p-1" />
                    <div>
                      <h4 className="font-bold text-white">{product.name}</h4>
                      <p className="text-sm text-white/60">{product.region} • {product.vintage}</p>
                    </div>
                    <div className="ml-auto text-primary font-bold">
                      R$ {product.price.toFixed(2)}
                    </div>
                  </div>
                ))}
                {searchQuery.trim() && filteredProducts.length === 0 && (
                  <div className="col-span-full text-center py-12">
                    <p className="text-white/40">Nenhum resultado encontrado para "{searchQuery}"</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        {currentPage === 'home' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Hero */}
            <header className="relative h-[75vh] flex items-center overflow-hidden">
              <div className="absolute inset-0 z-0">
                <img 
                  src="https://images.unsplash.com/photo-1504279577054-acfeccf8fc52?auto=format&fit=crop&q=80&w=1920" 
                  alt="Vinho Premium" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-background-dark/80 to-transparent"></div>
              </div>
              <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
                <div className="max-w-2xl">
                  <span className="text-primary uppercase tracking-widest text-sm font-bold mb-4 block">Reserva Limitada 2024</span>
                  <h1 className="text-6xl md:text-8xl text-white font-bold leading-none mb-8">Eleve seu <br/> Paladar.</h1>
                  <p className="text-xl text-slate-300 mb-10 leading-relaxed">Descubra uma seleção curada dos melhores vinhedos brasileiros, entregues diretamente da nossa adega para sua mesa.</p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button 
                      onClick={() => setCurrentPage('catalog')}
                      className="bg-primary text-white px-8 py-4 rounded-xl font-bold hover:bg-primary/90 transition-all flex items-center justify-center space-x-2"
                    >
                      <span>Explorar Catálogo</span>
                      <ArrowRight size={18} />
                    </button>
                    <button 
                      onClick={() => { setCurrentPage('club'); window.scrollTo(0, 0); }}
                      className="border border-white/30 text-white backdrop-blur-sm px-8 py-4 rounded-xl font-bold hover:bg-white/10 transition-all"
                    >
                      Assine o Clube
                    </button>
                  </div>
                </div>
              </div>
            </header>

            {/* Categories */}
            <section className="py-24 max-w-7xl mx-auto px-6">
            <div className="flex items-end justify-between mb-12">
              <div>
                <h2 className="text-4xl font-bold mb-4">Compre por Variedade</h2>
                <div className="w-20 h-1 bg-primary"></div>
              </div>
              <button 
                onClick={() => setCurrentPage('catalog')}
                className="text-primary font-bold flex items-center space-x-2 border-b border-primary"
              >
                <span>Ver Todos</span>
                <ArrowRight size={14} />
              </button>
            </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { name: 'Vinho Tinto', type: 'Red', sub: 'Encorpado & Intenso', img: 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?auto=format&fit=crop&q=80&w=800' },
                  { name: 'Vinho Branco', type: 'White', sub: 'Leve & Refrescante', img: 'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?auto=format&fit=crop&q=80&w=800' },
                  { name: 'Cervejas', type: 'Beer', sub: 'Artesanais & Especiais', img: 'https://images.unsplash.com/photo-1550341298-90d0b4cba551?auto=format&fit=crop&q=80&w=800' },
                  { name: 'Destilados', type: 'Spirit', sub: 'Gin, Whisky & Vodka', img: 'https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&q=80&w=800' },
                  { name: 'Não Alcoólicos', type: 'Non-Alcoholic', sub: 'Sucos & Águas', img: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&q=80&w=800' },
                  { name: 'Licores', type: 'Liqueur', sub: 'Doces & Cremosos', img: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=800' },
                  { name: 'Rosé', type: 'Rosé', sub: 'Floral & Delicado', img: 'https://images.unsplash.com/photo-1559158068-930a7518e41d?auto=format&fit=crop&q=80&w=800' },
                  { name: 'Espumante', type: 'Sparkling', sub: 'Festivo & Borbulhante', img: 'https://images.unsplash.com/photo-1594498653385-d5172b532c00?auto=format&fit=crop&q=80&w=800' }
                ].map((cat, i) => (
                  <div 
                    key={i} 
                    className="group relative aspect-[3/4] overflow-hidden rounded-xl cursor-pointer"
                    onClick={() => {
                      setSearchQuery(cat.type);
                      setCurrentPage('catalog');
                      window.scrollTo(0, 0);
                    }}
                  >
                    <img 
                      src={cat.img} 
                      alt={cat.name} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background-dark/90 via-transparent to-transparent"></div>
                    <div className="absolute bottom-6 left-6">
                      <h3 className="text-2xl font-bold text-white">{cat.name}</h3>
                      <p className="text-primary/80 text-sm">{cat.sub}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Best Value Section */}
            <section className="py-24 bg-slate-50">
              <div className="max-w-7xl mx-auto px-6">
                <div className="flex items-end justify-between mb-12">
                  <div>
                    <h2 className="text-4xl font-bold mb-4">Melhor Custo-Benefício</h2>
                    <p className="text-slate-500">Vinhos excelentes por menos de R$ 60,00</p>
                    <div className="w-20 h-1 bg-primary mt-4"></div>
                  </div>
                  <button 
                    onClick={() => {
                      setSearchQuery('');
                      setCurrentPage('catalog');
                      window.scrollTo(0, 0);
                    }}
                    className="text-primary font-bold flex items-center space-x-2 border-b border-primary"
                  >
                    <span>Ver Todos</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                  {PRODUCTS.filter(p => p.price < 60).slice(0, 4).map(product => (
                    <div key={product.id} className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-primary/5">
                      <div 
                        className="relative aspect-[3/4] overflow-hidden bg-white p-4 cursor-pointer"
                        onClick={() => navigateToDetails(product)}
                      >
                        <img 
                          src={product.image} 
                          alt={product.name} 
                          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute top-3 left-3 bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
                          Oferta
                        </div>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-lg mb-1 truncate">{product.name}</h3>
                        <p className="text-xs text-slate-500 mb-3">{product.region}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold text-primary">R$ {product.price.toFixed(2)}</span>
                          <button 
                            onClick={() => addToCart(product)}
                            className="bg-primary/10 hover:bg-primary text-primary hover:text-white p-2 rounded-lg transition-colors"
                          >
                            <ShoppingBag size={18} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Featured */}
            <section className="py-24 max-w-7xl mx-auto px-6">
              <div className="flex items-end justify-between mb-12">
                <div>
                  <h2 className="text-4xl font-bold mb-4">Seleções em Destaque</h2>
                  <div className="w-20 h-1 bg-primary"></div>
                </div>
                <button 
                  onClick={() => setCurrentPage('catalog')}
                  className="text-primary font-bold flex items-center space-x-2 border-b border-primary"
                >
                  <span>Ver Todos</span>
                  <ArrowRight size={14} />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                {PRODUCTS.slice(0, 3).map(product => (
                  <div key={product.id} className="group cursor-pointer" onClick={() => navigateToDetails(product)}>
                    <div className="relative aspect-[4/5] bg-white rounded-xl overflow-hidden mb-6 p-8 transition-shadow hover:shadow-2xl hover:shadow-primary/5">
                      <img 
                        src={product.image} 
                        alt={product.name} 
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSaveWine(product.id);
                        }}
                        className="absolute top-6 right-6 p-3 bg-white/80 backdrop-blur rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Heart size={20} className={savedWines.includes(product.id) ? "text-primary fill-primary" : "text-primary"} />
                      </button>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-slate-500 mb-1">{product.region} • {product.vintage}</p>
                      <h3 className="text-2xl font-bold mb-2">{product.name}</h3>
                      <p className="text-primary text-xl font-bold">R$ {product.price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        )}

        {currentPage === 'catalog' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-12 max-w-7xl mx-auto px-6">
            <h2 className="text-4xl font-bold mb-8 italic">A Seleção Completa</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {filteredProducts.map(product => (
                <div key={product.id} className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-primary/5">
                  <div 
                    className="relative aspect-[3/4] overflow-hidden bg-white p-6 cursor-pointer"
                    onClick={() => navigateToDetails(product)}
                  >
                    <img 
                      src={product.image} 
                      alt={product.name} 
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSaveWine(product.id);
                      }}
                      className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full text-slate-400 hover:text-primary transition-colors"
                    >
                      <Heart size={18} className={savedWines.includes(product.id) ? "text-primary fill-primary" : ""} />
                    </button>
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-xs font-bold text-primary/60 uppercase tracking-widest">{getTypeLabel(product.type)}</span>
                      <div className="flex items-center text-amber-500">
                        <Star size={12} fill="currentColor" />
                        <span className="text-xs font-bold ml-0.5">4.9</span>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold mb-1 group-hover:text-primary transition-colors cursor-pointer" onClick={() => navigateToDetails(product)}>{product.name}</h3>
                    <p className="text-sm text-slate-500 mb-4">{product.region} · {product.vintage}</p>
                    <div className="flex items-center justify-between mt-auto">
                      <span className="text-2xl font-bold text-slate-900">R$ {product.price.toFixed(2)}</span>
                      <button 
                        onClick={() => addToCart(product)}
                        className="bg-primary hover:bg-primary/90 text-white p-2 rounded-lg flex items-center justify-center transition-colors"
                      >
                        <ShoppingBag size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {currentPage === 'details' && selectedProduct && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto pb-24">
            <div className="p-4 flex items-center justify-between">
              <button onClick={() => setCurrentPage('catalog')} className="text-primary p-2 hover:bg-primary/10 rounded-full">
                <ArrowLeft size={24} />
              </button>
              <h2 className="text-lg font-bold">Detalhes do Produto</h2>
              <button className="text-primary p-2 hover:bg-primary/10 rounded-full">
                <Share2 size={24} />
              </button>
            </div>

            <div className="px-4 py-4">
              <div className="w-full aspect-[3/4] rounded-xl overflow-hidden shadow-xl relative bg-white p-8">
                <img 
                  src={selectedProduct.image} 
                  alt={selectedProduct.name} 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                <div className="absolute bottom-6 left-6">
                  <span className="bg-primary px-3 py-1 rounded-full text-xs font-bold tracking-widest uppercase text-white">Seleção Premium</span>
                </div>
              </div>
            </div>

            <div className="px-4 pt-4">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold leading-tight">{selectedProduct.name}</h1>
                  <p className="text-primary text-xl font-medium mt-1">
                    {['Red', 'White', 'Rosé', 'Sparkling'].includes(selectedProduct.type) ? `Safra ${selectedProduct.vintage}` : selectedProduct.vintage}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">R$ {selectedProduct.price.toFixed(2)}</p>
                  <p className="text-sm text-slate-500">750ml</p>
                </div>
              </div>
              <div className="flex items-center gap-1 mt-3">
                <div className="flex text-primary">
                  {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < 4 ? "currentColor" : "none"} />)}
                </div>
                <span className="text-sm font-medium ml-1 text-slate-600">4.8 (124 avaliações)</span>
              </div>
              <button 
                onClick={() => addToCart(selectedProduct)}
                className="w-full mt-6 bg-primary text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
              >
                <ShoppingBag size={20} />
                Adicionar ao Carrinho
              </button>
            </div>

            <section className="mt-10 px-4">
              <h3 className="text-xl font-bold border-b border-primary/10 pb-2 mb-4">Notas de Degustação</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-primary/5 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2 text-primary">
                    <Wine size={18} />
                    <span className="font-bold uppercase text-xs tracking-wider">Aroma</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">{selectedProduct.aroma}</p>
                </div>
                <div className="bg-primary/5 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2 text-primary">
                    <Utensils size={18} />
                    <span className="font-bold uppercase text-xs tracking-wider">Sabor</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">{selectedProduct.flavor}</p>
                </div>
              </div>
            </section>

            <section className="mt-10 px-4">
              <h3 className="text-xl font-bold border-b border-primary/10 pb-2 mb-4">Harmonização Perfeita</h3>
              <div className="flex justify-around py-4">
                {[
                  { icon: <Flame size={24} />, label: 'Carnes Grelhadas' },
                  { icon: <Utensils size={24} />, label: 'Queijos Maturados' },
                  { icon: <Pizza size={24} />, label: 'Chocolate Amargo' }
                ].map((p, i) => (
                  <div key={i} className="flex flex-col items-center gap-2">
                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      {p.icon}
                    </div>
                    <span className="text-xs font-medium">{p.label}</span>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        )}

        {currentPage === 'cart' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto min-h-[80vh] flex flex-col">
            <div className="p-4 flex items-center justify-between border-b border-primary/10">
              <button onClick={() => setCurrentPage('catalog')} className="text-primary p-2"><ArrowLeft size={24} /></button>
              <h2 className="text-xl font-bold">Minha Seleção</h2>
              <button className="text-slate-400 p-2"><Trash2 size={24} /></button>
            </div>

            <div className="flex-1 p-4 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-20">
                  <ShoppingBag size={64} className="mx-auto text-slate-200 mb-4" />
                  <p className="text-slate-500">Sua adega está vazia.</p>
                  <button 
                    onClick={() => setCurrentPage('catalog')}
                    className="mt-4 text-primary font-bold"
                  >
                    Começar a Comprar
                  </button>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-primary/5">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-20 h-20 object-cover rounded-lg border border-primary/10"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <div>
                          <p className="font-bold line-clamp-1">{item.name}</p>
                          <p className="text-slate-500 text-xs">{item.region}</p>
                        </div>
                        <p className="text-primary font-bold">R$ {(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                      <div className="flex items-center justify-end mt-2">
                        <div className="flex items-center gap-3 bg-background-light px-3 py-1 rounded-full border border-primary/20">
                          <button onClick={() => updateQuantity(item.id, -1)} className="w-6 h-6 flex items-center justify-center font-bold">-</button>
                          <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, 1)} className="w-6 h-6 flex items-center justify-center font-bold">+</button>
                        </div>
                        <button onClick={() => removeFromCart(item.id)} className="ml-4 text-slate-300 hover:text-red-500">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 bg-white rounded-t-3xl shadow-2xl border-t border-primary/10">
                <h3 className="text-lg font-bold mb-4">Resumo do Pedido</h3>
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-slate-500">
                    <span>Subtotal</span>
                    <span className="font-medium">R$ {cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Frete</span>
                    <span className="font-medium">R$ 15.00</span>
                  </div>
                  <div className="h-[1px] bg-primary/10 w-full my-2"></div>
                  <div className="flex justify-between text-xl font-bold">
                    <span>Total</span>
                    <span className="text-primary">R$ {(cartTotal + 15).toFixed(2)}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setCurrentPage('checkout')}
                  className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
                >
                  Finalizar Compra
                  <ArrowRight size={20} />
                </button>
              </div>
            )}
          </motion.div>
        )}

        {currentPage === 'cellar' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-7xl mx-auto py-12 px-6">
            <h2 className="text-4xl font-bold mb-8 italic">Minha Adega</h2>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-2">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <Heart size={20} className="text-primary fill-primary" />
                  Vinhos Salvos
                </h3>
                {savedWines.length === 0 ? (
                  <div className="bg-white p-12 rounded-2xl text-center border border-dashed border-primary/20">
                    <Wine size={48} className="mx-auto text-primary/20 mb-4" />
                    <p className="text-slate-500">Sua adega está vazia. Explore nosso catálogo e salve seus vinhos favoritos!</p>
                    <button 
                      onClick={() => setCurrentPage('catalog')}
                      className="mt-6 text-primary font-bold border-b border-primary"
                    >
                      Explorar Catálogo
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {PRODUCTS.filter(p => savedWines.includes(p.id)).map(product => (
                      <div key={product.id} className="bg-white p-4 rounded-xl shadow-sm flex gap-4 items-center border border-primary/5">
                        <img src={product.image} alt={product.name} className="w-20 h-20 object-cover rounded-lg" />
                        <div className="flex-1">
                          <h4 className="font-bold text-sm">{product.name}</h4>
                          <p className="text-xs text-slate-500">{product.vintage}</p>
                          <p className="text-primary font-bold mt-1">R$ {product.price.toFixed(2)}</p>
                        </div>
                        <button onClick={() => toggleSaveWine(product.id)} className="text-primary p-2">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <h3 className="text-xl font-bold mt-12 mb-6 flex items-center gap-2">
                  <History size={20} className="text-primary" />
                  Histórico de Pedidos
                </h3>
                <div className="space-y-4">
                  {[
                    { id: '#8842', date: '12 Mar, 2024', total: 425.00, status: 'Entregue' },
                    { id: '#8715', date: '05 Mar, 2024', total: 185.00, status: 'Entregue' }
                  ].map(order => (
                    <div key={order.id} className="bg-white p-6 rounded-xl shadow-sm flex justify-between items-center border border-primary/5">
                      <div>
                        <p className="font-bold text-sm">Pedido {order.id}</p>
                        <p className="text-xs text-slate-500">{order.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">R$ {order.total.toFixed(2)}</p>
                        <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-500">{order.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-8">
                <div className="bg-primary text-white p-8 rounded-2xl shadow-xl">
                  <h3 className="text-xl font-bold mb-4 italic">Clube Adega</h3>
                  <p className="text-sm opacity-80 mb-6">Você é um membro **Sommelier**. Aproveite 15% de desconto em todas as compras.</p>
                  <div className="w-full bg-white/20 h-2 rounded-full mb-2">
                    <div className="bg-white w-3/4 h-full rounded-full"></div>
                  </div>
                  <p className="text-[10px] uppercase tracking-widest font-bold">750 pontos para o próximo nível</p>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-primary/10">
                  <h3 className="font-bold mb-4">Recomendações para Você</h3>
                  <div className="space-y-4">
                    {PRODUCTS.slice(4, 6).map(p => (
                      <div key={p.id} className="flex gap-3 items-center cursor-pointer group" onClick={() => navigateToDetails(p)}>
                        <img src={p.image} alt={p.name} className="w-12 h-12 object-cover rounded-lg" />
                        <div>
                          <p className="text-xs font-bold group-hover:text-primary transition-colors">{p.name}</p>
                          <p className="text-[10px] text-slate-500">{p.type}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {currentPage === 'profile' && currentUser && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto py-12 px-6">
            {profileTab === 'overview' ? (
              <>
                <div className="flex items-center gap-6 mb-12">
                  <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary border-2 border-primary/20">
                    <User size={48} />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold">{currentUser.firstName} {currentUser.lastName}</h2>
                    <p className="text-slate-500">Membro desde Março 2024</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    { icon: <User size={20} />, title: 'Dados Pessoais', sub: 'Nome, CPF, Data de Nascimento', tab: 'personal' },
                    { icon: <MapPin size={20} />, title: 'Endereços', sub: 'Gerenciar locais de entrega', tab: 'addresses' },
                    { icon: <CreditCard size={20} />, title: 'Pagamentos', sub: 'Cartões salvos e métodos', tab: 'payments' },
                    { icon: <Bell size={20} />, title: 'Notificações', sub: 'Preferências de e-mail e SMS', tab: 'notifications' },
                    { icon: <Settings size={20} />, title: 'Configurações', sub: 'Privacidade e segurança', tab: 'settings' },
                    { 
                      icon: <LogOut size={20} />, 
                      title: 'Sair da Conta', 
                      sub: 'Encerrar sessão atual', 
                      color: 'text-red-500',
                      action: () => {
                        setCurrentUser(null);
                        setCurrentPage('home');
                      }
                    }
                  ].map((item, i) => (
                    <button 
                      key={i} 
                      onClick={item.action || (() => setProfileTab(item.tab as any))}
                      className="bg-white p-6 rounded-2xl border border-primary/5 shadow-sm hover:shadow-md transition-all flex items-start gap-4 text-left group"
                    >
                      <div className={`p-3 rounded-xl bg-slate-50 group-hover:bg-primary/10 transition-colors ${item.color || 'text-primary'}`}>
                        {item.icon}
                      </div>
                      <div>
                        <h4 className={`font-bold text-slate-900 ${item.color || ''}`}>{item.title}</h4>
                        <p className="text-xs text-slate-500 mt-1">{item.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="bg-white rounded-3xl p-8 border border-primary/10 shadow-sm">
                <button 
                  onClick={() => setProfileTab('overview')}
                  className="flex items-center gap-2 text-primary font-bold mb-8 hover:gap-3 transition-all"
                >
                  <ArrowLeft size={20} /> Voltar ao Perfil
                </button>
                
                <div className="text-center py-20">
                  <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center text-primary mx-auto mb-6">
                    {profileTab === 'personal' && <User size={40} />}
                    {profileTab === 'addresses' && <MapPin size={40} />}
                    {profileTab === 'payments' && <CreditCard size={40} />}
                    {profileTab === 'notifications' && <Bell size={40} />}
                    {profileTab === 'settings' && <Settings size={40} />}
                  </div>
                  <h3 className="text-2xl font-bold mb-2">
                    {profileTab === 'personal' && 'Dados Pessoais'}
                    {profileTab === 'addresses' && 'Meus Endereços'}
                    {profileTab === 'payments' && 'Métodos de Pagamento'}
                    {profileTab === 'notifications' && 'Notificações'}
                    {profileTab === 'settings' && 'Configurações'}
                  </h3>
                  <p className="text-slate-500 max-w-md mx-auto">
                    Esta funcionalidade está sendo preparada para você. Em breve você poderá gerenciar todas as suas informações diretamente por aqui.
                  </p>
                  <button 
                    onClick={() => setProfileTab('overview')}
                    className="mt-8 bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors"
                  >
                    Entendido
                  </button>
                </div>
              </div>
            )}

            <div className="mt-12 p-8 bg-slate-900 text-white rounded-3xl relative overflow-hidden">
              <div className="relative z-10">
                <h3 className="text-2xl font-bold mb-2 italic">Precisa de ajuda?</h3>
                <p className="text-sm opacity-70 mb-6">Nossos especialistas estão disponíveis para ajudar você a escolher o vinho perfeito.</p>
                <button 
                  onClick={() => window.open('https://wa.me/5511999999999?text=Olá! Gostaria de falar com um sommelier sobre os vinhos da Adega VinoVault.', '_blank')}
                  className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-primary/90 transition-colors"
                >
                  Falar com Sommelier
                </button>
              </div>
              <Wine size={120} className="absolute -right-10 -bottom-10 text-white/5 rotate-12" />
            </div>
          </motion.div>
        )}

        {currentPage === 'login' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md mx-auto py-24 px-6">
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/10">
              <h2 className="text-3xl font-bold mb-2 italic">Bem-vindo de volta</h2>
              <p className="text-slate-500 mb-8">Acesse sua adega exclusiva.</p>
              
              <form onSubmit={handleLogin} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
                  <input 
                    type="email" 
                    required
                    value={loginForm.email}
                    onChange={(e) => setLoginForm({...loginForm, email: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="seu@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
                  <input 
                    type="password" 
                    required
                    value={loginForm.password}
                    onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="••••••••"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                >
                  Entrar
                </button>
              </form>
              
              <p className="text-center mt-8 text-sm text-slate-500">
                Não tem uma conta?{' '}
                <button onClick={() => setCurrentPage('register')} className="text-primary font-bold hover:underline">
                  Cadastre-se
                </button>
              </p>
            </div>
          </motion.div>
        )}

        {currentPage === 'register' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl mx-auto py-24 px-6">
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-primary/10">
              <h2 className="text-3xl font-bold mb-2 italic">Criar Conta</h2>
              <p className="text-slate-500 mb-8">Junte-se à nossa comunidade de apreciadores.</p>
              
              <form onSubmit={handleRegister} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Nome</label>
                    <input 
                      type="text" 
                      required
                      value={registerForm.firstName}
                      onChange={(e) => setRegisterForm({...registerForm, firstName: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      placeholder="João"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Sobrenome</label>
                    <input 
                      type="text" 
                      required
                      value={registerForm.lastName}
                      onChange={(e) => setRegisterForm({...registerForm, lastName: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      placeholder="Silva"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
                  <input 
                    type="email" 
                    required
                    value={registerForm.email}
                    onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="seu@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Telefone</label>
                  <input 
                    type="tel" 
                    required
                    value={registerForm.phone}
                    onChange={(e) => setRegisterForm({...registerForm, phone: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                    placeholder="(11) 99999-9999"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Senha</label>
                    <input 
                      type="password" 
                      required
                      minLength={6}
                      value={registerForm.password}
                      onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Repetir Senha</label>
                    <input 
                      type="password" 
                      required
                      minLength={6}
                      value={registerForm.confirmPassword}
                      onChange={(e) => setRegisterForm({...registerForm, confirmPassword: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                <button 
                  type="submit"
                  className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
                >
                  Cadastrar Agora
                </button>
              </form>
              
              <p className="text-center mt-8 text-sm text-slate-500">
                Já tem uma conta?{' '}
                <button onClick={() => setCurrentPage('login')} className="text-primary font-bold hover:underline">
                  Entrar
                </button>
              </p>
            </div>
          </motion.div>
        )}

        {currentPage === 'checkout' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto py-12 px-6">
            <div className="flex items-center gap-4 mb-8">
              <button onClick={() => setCurrentPage('cart')} className="text-primary p-2 hover:bg-primary/10 rounded-full">
                <ArrowLeft size={24} />
              </button>
              <h2 className="text-3xl font-bold">Finalizar Pedido</h2>
            </div>

            <div className="grid grid-cols-1 gap-8">
              {/* Contact Info */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-primary/10">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center text-sm">1</span>
                  Informações de Contato
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
                    <input 
                      type="email" 
                      value={checkoutForm.email}
                      onChange={(e) => setCheckoutForm({...checkoutForm, email: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      placeholder="seu@email.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Telefone</label>
                    <input 
                      type="tel" 
                      value={checkoutForm.phone}
                      onChange={(e) => setCheckoutForm({...checkoutForm, phone: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      placeholder="(11) 99999-9999"
                    />
                  </div>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-primary/10">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center text-sm">2</span>
                  Endereço de Entrega
                </h3>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Endereço Completo</label>
                  <textarea 
                    value={checkoutForm.address}
                    onChange={(e) => setCheckoutForm({...checkoutForm, address: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all h-24 resize-none"
                    placeholder="Rua, número, complemento, bairro, cidade e CEP"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-primary/10">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center text-sm">3</span>
                  Forma de Pagamento
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { id: 'card', label: 'Cartão', icon: '💳' },
                    { id: 'pix', label: 'PIX', icon: '📱' },
                    { id: 'boleto', label: 'Boleto', icon: '📄' }
                  ].map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setCheckoutForm({...checkoutForm, paymentMethod: method.id as any})}
                      className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all ${
                        checkoutForm.paymentMethod === method.id 
                          ? 'border-primary bg-primary/5 text-primary' 
                          : 'border-slate-100 hover:border-primary/30'
                      }`}
                    >
                      <span className="text-2xl">{method.icon}</span>
                      <span className="font-bold text-sm">{method.label}</span>
                    </button>
                  ))}
                </div>

                {checkoutForm.paymentMethod === 'card' && (
                  <div className="mt-6 space-y-4 animate-in fade-in slide-in-from-top-2">
                    <input className="w-full px-4 py-3 rounded-xl border border-slate-200" placeholder="Número do Cartão" />
                    <div className="grid grid-cols-2 gap-4">
                      <input className="px-4 py-3 rounded-xl border border-slate-200" placeholder="MM/AA" />
                      <input className="px-4 py-3 rounded-xl border border-slate-200" placeholder="CVV" />
                    </div>
                    <input className="w-full px-4 py-3 rounded-xl border border-slate-200" placeholder="Nome no Cartão" />
                  </div>
                )}

                {checkoutForm.paymentMethod === 'pix' && (
                  <div className="mt-6 p-4 bg-slate-50 rounded-xl text-center animate-in fade-in">
                    <p className="text-sm text-slate-600 mb-2">O código PIX será gerado após a confirmação.</p>
                    <div className="w-32 h-32 bg-slate-200 mx-auto rounded-lg flex items-center justify-center text-slate-400">
                      QR Code
                    </div>
                  </div>
                )}
              </div>

              {/* Order Summary & Confirm */}
              <div className="bg-primary text-white p-8 rounded-2xl shadow-xl">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-lg opacity-80">Total do Pedido</span>
                  <span className="text-3xl font-bold">R$ {(cartTotal + 15).toFixed(2)}</span>
                </div>
                <button 
                  onClick={() => {
                    alert('Pedido realizado com sucesso! Em breve você receberá um e-mail de confirmação.');
                    setCart([]);
                    setCurrentPage('home');
                  }}
                  className="w-full bg-white text-primary py-4 rounded-xl font-bold text-lg hover:bg-slate-50 transition-colors"
                >
                  Confirmar Pedido
                </button>
                <p className="text-center text-xs mt-4 opacity-60">
                  Ao confirmar, você concorda com nossos termos de serviço.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {currentPage === 'club' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto py-24 px-6">
            <div className="text-center mb-16">
              <h2 className="text-5xl font-bold mb-4 italic">Clube Adega E&F</h2>
              <p className="text-xl text-slate-500">Experiências exclusivas entregues na sua porta todos os meses.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                { name: 'Entusiasta', price: '149', features: ['2 Garrafas Selecionadas', 'Fichas Técnicas', '10% de Desconto na Loja'] },
                { name: 'Sommelier', price: '299', features: ['4 Garrafas Premium', 'Acesso Antecipado', '15% de Desconto na Loja', 'Frete Grátis'] },
                { name: 'Reserva Especial', price: '549', features: ['6 Garrafas Raras', 'Consultoria com Sommelier', '20% de Desconto na Loja', 'Convites para Eventos'] }
              ].map((plan, i) => (
                <div key={i} className={`p-8 rounded-3xl border ${i === 1 ? 'border-primary bg-primary/5 shadow-xl scale-105' : 'border-primary/10 bg-white'} flex flex-col`}>
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mb-8">
                    <span className="text-4xl font-bold text-primary">R$ {plan.price}</span>
                    <span className="text-slate-500">/mês</span>
                  </div>
                  <ul className="space-y-4 mb-10 flex-1">
                    {plan.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-2 text-sm text-slate-600">
                        <Star size={16} className="text-primary fill-primary" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button 
                    onClick={() => alert('Obrigado! Entraremos em contato para finalizar sua assinatura do plano ' + plan.name)}
                    className={`w-full py-4 rounded-xl font-bold transition-all ${i === 1 ? 'bg-primary text-white hover:bg-primary/90' : 'border border-primary text-primary hover:bg-primary/5'}`}
                  >
                    Assinar Agora
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {currentPage === 'history' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto py-24 px-6">
            <h2 className="text-5xl font-bold mb-12 italic">Nossa História</h2>
            <div className="prose prose-slate lg:prose-xl">
              <p className="text-lg text-slate-600 leading-relaxed mb-8">
                A Adega VinoVault nasceu de uma paixão profunda pelas terras brasileiras e pela arte da vinificação. Fundada em 2015, nossa missão sempre foi elevar o vinho nacional ao patamar de excelência que ele merece.
              </p>
              <img src="https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&q=80&w=1200" alt="Vinhedo" className="w-full h-96 object-cover rounded-3xl mb-12" />
              <p className="text-lg text-slate-600 leading-relaxed mb-8">
                Começamos como uma pequena curadoria no Vale dos Vinhedos, selecionando pessoalmente cada rótulo de produtores familiares que dedicam suas vidas à videira. Hoje, somos referência em vinhos premium no Brasil, conectando apreciadores às safras mais exclusivas do país.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary mb-2">500+</div>
                  <div className="text-sm text-slate-500 uppercase tracking-widest">Rótulos Curados</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary mb-2">50+</div>
                  <div className="text-sm text-slate-500 uppercase tracking-widest">Vinícolas Parceiras</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-primary mb-2">15k</div>
                  <div className="text-sm text-slate-500 uppercase tracking-widest">Clientes Felizes</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {currentPage === 'regions' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto py-24 px-6">
            <h2 className="text-5xl font-bold mb-12 italic">Regiões Vinícolas</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {[
                { name: 'Vale dos Vinhedos, RS', desc: 'O coração da produção nacional, famoso por seus Merlots e espumantes de classe mundial.', img: 'https://images.unsplash.com/photo-1516594915697-87eb3b1c14ea?auto=format&fit=crop&q=80&w=800' },
                { name: 'Serra da Mantiqueira, SP/MG', desc: 'Vinhos de inverno que surpreendem pela elegância e frescor em altitudes elevadas.', img: 'https://images.unsplash.com/photo-1510850438481-203fa7131704?auto=format&fit=crop&q=80&w=800' },
                { name: 'Pinto Bandeira, RS', desc: 'O melhor terroir para espumantes no Hemisfério Sul, com Denominação de Origem própria.', img: 'https://images.unsplash.com/photo-1594498653385-d5172b532c00?auto=format&fit=crop&q=80&w=800' },
                { name: 'Vale do São Francisco, BA/PE', desc: 'Vinhos tropicais únicos, produzidos em uma região de clima semiárido com irrigação.', img: 'https://images.unsplash.com/photo-1504279577054-acfeccf8fc52?auto=format&fit=crop&q=80&w=800' }
              ].map((region, i) => (
                <div key={i} className="group cursor-pointer">
                  <div className="relative h-80 overflow-hidden rounded-3xl mb-6">
                    <img src={region.img} alt={region.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
                  </div>
                  <h3 className="text-2xl font-bold mb-2">{region.name}</h3>
                  <p className="text-slate-600 leading-relaxed">{region.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {currentPage === 'blog' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto py-24 px-6">
            <h2 className="text-5xl font-bold mb-12 italic">Blog do Especialista</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {[
                { title: 'Como Harmonizar Vinhos Tintos com Queijos', date: '15 Mar, 2024', img: 'https://images.unsplash.com/photo-1553361371-9bb220269716?auto=format&fit=crop&q=80&w=800' },
                { title: 'A Ascensão dos Vinhos Laranja no Brasil', date: '10 Mar, 2024', img: 'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&q=80&w=800' },
                { title: '5 Dicas para Armazenar sua Coleção em Casa', date: '05 Mar, 2024', img: 'https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&q=80&w=800' }
              ].map((post, i) => (
                <div key={i} className="group cursor-pointer">
                  <div className="relative aspect-video overflow-hidden rounded-2xl mb-6">
                    <img src={post.img} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <span className="text-primary text-xs font-bold uppercase tracking-widest">{post.date}</span>
                  <h3 className="text-xl font-bold mt-2 group-hover:text-primary transition-colors">{post.title}</h3>
                  <p className="text-slate-500 text-sm mt-4 leading-relaxed">Leia mais sobre as tendências e segredos do mundo dos vinhos com nossos sommeliers...</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {currentPage === 'shipping' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto py-24 px-6">
            <h2 className="text-5xl font-bold mb-12 italic">Envio & Entrega</h2>
            <div className="space-y-12">
              <section>
                <h3 className="text-2xl font-bold mb-4">Prazos de Entrega</h3>
                <p className="text-slate-600 leading-relaxed">
                  Entregamos em todo o território nacional. O prazo de entrega varia de acordo com a sua região:
                </p>
                <ul className="mt-4 space-y-2 text-slate-600">
                  <li>• <strong>São Paulo (Capital):</strong> Até 2 dias úteis.</li>
                  <li>• <strong>Região Sudeste:</strong> 3 a 5 dias úteis.</li>
                  <li>• <strong>Demais Regiões:</strong> 7 a 12 dias úteis.</li>
                </ul>
              </section>
              <section>
                <h3 className="text-2xl font-bold mb-4">Embalagem Segura</h3>
                <p className="text-slate-600 leading-relaxed">
                  Utilizamos embalagens térmicas e reforçadas, desenvolvidas especificamente para o transporte de garrafas, garantindo que seu vinho chegue em perfeitas condições e na temperatura ideal.
                </p>
              </section>
              <section>
                <h3 className="text-2xl font-bold mb-4">Frete Grátis</h3>
                <p className="text-slate-600 leading-relaxed">
                  Oferecemos frete grátis para compras acima de R$ 500,00 em todo o Brasil. Membros do Clube Sommelier e Reserva Especial possuem frete grátis ilimitado.
                </p>
              </section>
            </div>
          </motion.div>
        )}

        {currentPage === 'returns' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto py-24 px-6">
            <h2 className="text-5xl font-bold mb-12 italic">Política de Devolução</h2>
            <div className="space-y-12">
              <section>
                <h3 className="text-2xl font-bold mb-4">Satisfação Garantida</h3>
                <p className="text-slate-600 leading-relaxed">
                  Se por qualquer motivo você não estiver satisfeito com sua compra, você tem até 7 dias após o recebimento para solicitar a troca ou devolução.
                </p>
              </section>
              <section>
                <h3 className="text-2xl font-bold mb-4">Vinho com Defeito (Bouchonné)</h3>
                <p className="text-slate-600 leading-relaxed">
                  Caso identifique algum defeito no vinho (como o famoso "gosto de rolha"), entre em contato imediatamente. Realizaremos a troca da garrafa sem custo adicional, mediante a devolução da garrafa original com pelo menos 3/4 do líquido.
                </p>
              </section>
              <section>
                <h3 className="text-2xl font-bold mb-4">Como Solicitar</h3>
                <p className="text-slate-600 leading-relaxed">
                  Envie um e-mail para <strong>sac@vinovault.com</strong> com o número do seu pedido e o motivo da solicitação. Nossa equipe responderá em até 24 horas úteis.
                </p>
              </section>
            </div>
          </motion.div>
        )}

        {currentPage === 'contact' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-5xl mx-auto py-24 px-6">
            <h2 className="text-5xl font-bold mb-12 italic">Fale Conosco</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
              <div>
                <p className="text-lg text-slate-600 mb-8">Estamos aqui para ajudar você a encontrar o vinho perfeito ou resolver qualquer dúvida sobre seu pedido.</p>
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                      <Bell size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold">Telefone & WhatsApp</h4>
                      <p className="text-slate-500">(11) 99999-9999</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                      <User size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold">E-mail</h4>
                      <p className="text-slate-500">contato@vinovault.com</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold">Endereço</h4>
                      <p className="text-slate-500">Av. Paulista, 1000 - São Paulo, SP</p>
                    </div>
                  </div>
                </div>
              </div>
              <form className="space-y-6 bg-white p-8 rounded-3xl border border-primary/10 shadow-sm" onSubmit={(e) => { e.preventDefault(); alert('Mensagem enviada com sucesso! Responderemos em breve.'); }}>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
                  <input required className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-primary transition-all" placeholder="Seu nome" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">E-mail</label>
                  <input required type="email" className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-primary transition-all" placeholder="seu@email.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Mensagem</label>
                  <textarea required className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-primary transition-all h-32 resize-none" placeholder="Como podemos ajudar?"></textarea>
                </div>
                <button type="submit" className="w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-primary/90 transition-colors">Enviar Mensagem</button>
              </form>
            </div>
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-primary/10 pt-20 pb-10 bg-white/50">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1">
            <span className="text-primary text-3xl font-bold italic tracking-tighter mb-6 block">Adega E&F</span>
            <p className="text-slate-500 text-sm leading-relaxed">Curadoria das safras mais excepcionais do Brasil para o conhecedor exigente.</p>
          </div>
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-primary mb-6">Navegação</h4>
            <ul className="space-y-4 text-sm text-slate-500">
              <li className="hover:text-primary cursor-pointer transition-colors" onClick={() => { setCurrentPage('history'); window.scrollTo(0, 0); }}>Nossa História</li>
              <li className="hover:text-primary cursor-pointer transition-colors" onClick={() => { setCurrentPage('regions'); window.scrollTo(0, 0); }}>Regiões Vinícolas</li>
              <li className="hover:text-primary cursor-pointer transition-colors" onClick={() => { setCurrentPage('blog'); window.scrollTo(0, 0); }}>Blog do Especialista</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-primary mb-6">Suporte</h4>
            <ul className="space-y-4 text-sm text-slate-500">
              <li className="hover:text-primary cursor-pointer transition-colors" onClick={() => { setCurrentPage('shipping'); window.scrollTo(0, 0); }}>Envio & Entrega</li>
              <li className="hover:text-primary cursor-pointer transition-colors" onClick={() => { setCurrentPage('returns'); window.scrollTo(0, 0); }}>Política de Devolução</li>
              <li className="hover:text-primary cursor-pointer transition-colors" onClick={() => { setCurrentPage('contact'); window.scrollTo(0, 0); }}>Fale Conosco</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-xs uppercase tracking-widest text-primary mb-6">Newsletter</h4>
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                if (newsletterEmail) {
                  alert(`Obrigado! O e-mail ${newsletterEmail} foi cadastrado com sucesso em nossa newsletter.`);
                  setNewsletterEmail('');
                }
              }}
              className="flex gap-2"
            >
              <input 
                required
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 bg-primary/5 border border-primary/20 rounded-lg px-4 py-2 text-sm outline-none focus:border-primary transition-colors" 
                placeholder="Endereço de E-mail" 
              />
              <button type="submit" className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors">Assinar</button>
            </form>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-16 pt-8 border-t border-primary/5 text-center text-xs text-slate-400">
          © 2024 Adega E&F. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  );
}
