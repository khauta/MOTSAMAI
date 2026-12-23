import { RadioShow } from './types';

export const CURRENT_SHOW: RadioShow = {
  id: '1',
  title: 'The Accordion Hour',
  description: 'Famo favourites, old and new.',
  startTime: '16:00',
  endTime: '18:00',
  imageUrl: 'https://picsum.photos/seed/radio1/400/400',
  presenters: 'Sekama Beats',
  isLive: true,
};

export const UP_NEXT_SHOW: RadioShow = {
  id: '2',
  title: 'New Voices',
  description: "Fresh music from Maseru and beyond.",
  startTime: '18:00',
  endTime: '19:00',
  imageUrl: 'https://picsum.photos/seed/radio2/100/100',
  isLive: false,
};