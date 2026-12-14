// FAQ page.
(() => {
  const faqs = [
    ['How do I make a reservation?', 'Open Book a Table, choose the number of guests, date and time, add your seating preference and details, then confirm.'],
    ['Can I book a table without ordering food first?', 'Yes. Book a table first, then order at the counter or with our staff when you arrive.'],
    ['What is seating preference?', 'You can request any seat, indoor, outdoor, near a window or the family area. Final seating depends on availability when you arrive.'],
    ['Does seating preference cost extra?', 'No. It is a request only. The booking estimate is the deposit, less any student discount, plus the service fee.'],
    ['How does table availability work?', 'Each time slot has a limited number of tables. Once none are left, or the time has passed, that slot cannot be selected.'],
    ['Can I update or cancel my booking?', 'Yes. Open My Bookings to change the guest count or special request, pay the deposit, or cancel.'],
    ['Can guests see other customers’ bookings?', 'No. Guests only see bookings made in their own browser, and registered users only see bookings on their account.'],
    ['How does the student discount work?', 'Students get 10% off before the service fee. A Student ID saved on your account is applied automatically. Guests can tick the option and type their ID.'],
    ['Can I order food online?', 'Yes. Add dishes to your cart on Order Online, choose pickup or delivery, then pay.'],
    ['What is Demo Payment?', 'It imitates an online payment gateway for this prototype. The status becomes Paid (Demo), and no real money is charged.'],
    ['Where is the data stored?', 'For now it is kept in this browser (localStorage) as a temporary database. A real database will be connected later.'],
    ['What can the admin do?', 'The admin can change booking and order status, mark payments, delete records, add menu items, view graphs, export CSV, and print reports and receipts.']
  ];

  $('#faqList').innerHTML = faqs.map(([question, answer], index) => `
    <details name="faq" ${index === 0 ? 'open' : ''}>
      <summary>${esc(question)}</summary>
      <p>${esc(answer)}</p>
    </details>`).join('');
})();
