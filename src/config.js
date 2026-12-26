// Фрейм 45:2. До согласования границ в 3 и 14 лет продажа отключена.
export const tickets = {
  prices: { child: 600, adult: 700, student: 600, pensioner: 600 },
  sale: 'pending', // pending | venue | online
  paymentUrl: null, // только подтверждённая HTTPS-ссылка при sale: 'online'
}

export const venue = {
  address: 'Ишимбай, ул. Стахановская, 92',
  routeUrl: null, // до подтверждения входа ищем только адрес здания
}
