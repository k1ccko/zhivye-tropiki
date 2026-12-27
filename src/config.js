export const tickets = {
  prices: { child: 600, adult: 800, student: 700, pensioner: 700 },
  sale: 'venue',
  paymentUrl: null, // только подтверждённая HTTPS-ссылка при sale: 'online'
}

export const venue = {
  opens: '11:00', closes: '20:00', salesEnd: '19:30',
  address: 'Ишимбай, ул. Стахановская, 92',
  routeUrl: null, // до подтверждения входа ищем только адрес здания
}
