// Суммы в рублях. null означает, что цену ещё не подтвердили.
export const tickets = {
  prices: { adult: null, child: null, family: null },
  sale: 'pending', // pending | venue | online
  paymentUrl: null, // только подтверждённая HTTPS-ссылка при sale: 'online'
}

export const venue = {
  address: 'Ишимбай, ул. Стахановская, 92',
  routeUrl: null, // до подтверждения входа ищем только адрес здания
}
