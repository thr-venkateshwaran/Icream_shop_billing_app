window.IceBill = window.IceBill || {};

window.IceBill.DEFAULT_SHOP_INFO = {
  name: 'Chill Buddy',
  address: '14 Creamery Lane, MG Road, Bengaluru',
  phone: '+91 98765 43210',
};

window.IceBill.FLAVOR_PALETTE = [
  { id: 'vanilla', bg: '#FFF7E6', accent: '#F2C97D', dot: '#EAB308' },
  { id: 'chocolate', bg: '#F4EAE4', accent: '#9B6B56', dot: '#6F4E37' },
  { id: 'strawberry', bg: '#FFE8EF', accent: '#F48FB1', dot: '#EC4899' },
  { id: 'butterscotch', bg: '#FFF1DF', accent: '#F5A65B', dot: '#D97706' },
  { id: 'mango', bg: '#FFF4D6', accent: '#FBBF24', dot: '#F59E0B' },
  { id: 'black-currant', bg: '#F2E8FC', accent: '#A87CE3', dot: '#7C3AED' },
  { id: 'pista', bg: '#EAF7EC', accent: '#7BC98E', dot: '#16A34A' },
  { id: 'cookies-cream', bg: '#EFEFF5', accent: '#8E8BA6', dot: '#4B5563' },
  { id: 'custom', bg: '#FCEAF4', accent: '#DF85B5', dot: '#DB2777' },
];

window.IceBill.DEFAULT_PRODUCTS = [
  { id: 'prod-vanilla', name: 'Vanilla', price: 50, colorKey: 'vanilla' },
  { id: 'prod-chocolate', name: 'Chocolate', price: 80, colorKey: 'chocolate' },
  { id: 'prod-strawberry', name: 'Strawberry', price: 60, colorKey: 'strawberry' },
  { id: 'prod-butterscotch', name: 'Butterscotch', price: 70, colorKey: 'butterscotch' },
  { id: 'prod-mango', name: 'Mango', price: 60, colorKey: 'mango' },
  { id: 'prod-black-currant', name: 'Black Currant', price: 90, colorKey: 'black-currant' },
  { id: 'prod-pista', name: 'Pista', price: 80, colorKey: 'pista' },
  { id: 'prod-cookies-cream', name: 'Cookies & Cream', price: 100, colorKey: 'cookies-cream' },
];
