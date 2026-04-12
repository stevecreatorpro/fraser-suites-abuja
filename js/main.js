/* ═══════════════════════════════════════════════════════════════
   FRASER SUITES ABUJA — Scripts
   ═══════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  BookingManager.initBadge();
  initDualBookingWidget();
  initRevealOnScroll();
  initMobileMenu();
  initSmartForms();
});

function initMobileMenu() {
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      nav.classList.toggle('active');
    });
  }
}

function initDualBookingWidget() {
  const tabs = document.querySelectorAll('.booking-tab');
  const forms = document.querySelectorAll('.booking-form-area');
  
  if (tabs.length === 0) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      forms.forEach(f => f.classList.remove('active'));
      tab.classList.add('active');
      const targetId = tab.dataset.target;
      document.getElementById(targetId).classList.add('active');
    });
  });
}

function initSmartForms() {
  const formConfigs = [
    { id: 'shortStayForm', type: 'Short Stay', title: 'Residence Pre-Check', redirect: 'booking.html?type=short' },
    { id: 'longStayForm', type: 'Extended Stay', title: 'Corporate Leasing Enquiry', msg: 'Thank you! Our Corporate Leasing Manager will contact you within 24 hours.' },
    { id: 'extendedStayForm', type: 'Extended Stay', title: 'Corporate/Diplomatic Enquiry', msg: 'Your comprehensive enquiry has been logged.' },
    { id: 'diningForm', type: 'Dining Registration', title: 'Table Reservation', msg: 'Your table is reserved. Check your email for confirmation.' },
    { id: 'meetingForm', type: 'Event Enquiry', title: 'Conference Booking Request', msg: 'Enquiry securely transmitted to our Banqueting Manager.' },
    { id: 'checkoutForm', type: 'Short Stay', title: 'Confirmed Booking (+ Airport Transfer)', redirect: 'my-bookings.html', finalMsg: 'Booking Confirmed! You have bypassed OTAs.' }
  ];

  formConfigs.forEach(conf => {
    const form = document.getElementById(conf.id);
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const ogText = btn.textContent;
      btn.textContent = 'Processing...';

      // Extract details
      const payload = {};
      const inputs = form.querySelectorAll('input, select, textarea');
      inputs.forEach(input => {
        let label = input.previousElementSibling?.textContent || input.placeholder || input.name || 'Field';
        let val = input.type === 'checkbox' ? (input.checked ? 'Yes' : 'No') : input.value;
        if (input.type === 'date') val = new Date(val).toLocaleDateString() || val;
        if(val) payload[label] = val;
      });

      // Save to manager
      BookingManager.addBooking(conf.type, conf.title, payload);

      setTimeout(() => {
        if (conf.finalMsg) alert(conf.finalMsg);
        else if (conf.msg) alert(conf.msg);
        
        btn.textContent = ogText;
        if (conf.redirect) window.location.href = conf.redirect;
        else form.reset();
      }, 1000);
    });
  });
}

function initRevealOnScroll() {
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  
  const revealOnScroll = () => {
    const windowHeight = window.innerHeight;
    const elementVisible = 100;
    
    reveals.forEach(reveal => {
      const elementTop = reveal.getBoundingClientRect().top;
      if (elementTop < windowHeight - elementVisible) {
        reveal.classList.add('active');
      }
    });
  };
  
  window.addEventListener('scroll', revealOnScroll);
  revealOnScroll(); // trigger once on load
}

/* ── Booking Manager ── */
const BookingManager = {
  dbKey: 'fs_bookings',
  
  get() {
    return JSON.parse(localStorage.getItem(this.dbKey) || '[]');
  },
  
  save(data) {
    localStorage.setItem(this.dbKey, JSON.stringify(data));
    this.initBadge();
  },
  
  addBooking(type, title, payload) {
    const data = this.get();
    const isConfirmation = title.includes('Confirmed');
    
    // Auto-cancel previous pre-checks if making a real booking
    if (isConfirmation) {
      data.forEach(b => { if(b.title === 'Residence Pre-Check' && b.status === 'Active') b.status = 'Cancelled'; });
    }

    data.unshift({
      id: "FS-" + Math.floor(100000 + Math.random() * 900000),
      type,
      title,
      date: new Date().toISOString(),
      status: 'Active',
      payload
    });
    this.save(data);
  },
  
  initBadge() {
    const badges = document.querySelectorAll('.booking-badge');
    const data = this.get();
    const activeCount = data.filter(b => b.status === 'Active').length;
    
    badges.forEach(badge => {
      if (activeCount > 0) {
        badge.style.display = 'flex';
        badge.textContent = activeCount;
        
        // Add subtle animation for active state
        if(!document.getElementById('badgeAnim')) {
          const s = document.createElement('style');
          s.id = 'badgeAnim';
          s.innerHTML = `@keyframes badgePulse { 0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(199, 169, 122, 0.7); } 70% { transform: scale(1.05); box-shadow: 0 0 0 6px rgba(199, 169, 122, 0); } 100% { transform: scale(1); } } .booking-badge { animation: badgePulse 2s infinite; }`;
          document.head.appendChild(s);
        }
      } else {
        badge.style.display = 'none';
      }
    });
  }
};
