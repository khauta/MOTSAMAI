import { RadioShow } from './types';

export const CURRENT_SHOW: RadioShow = {
  id: '1',
  title: 'Radio 1 Anthems',
  description: 'All day anthems from the 00s to now.',
  startTime: '16:00',
  endTime: '18:00',
  imageUrl: 'https://picsum.photos/seed/radio1/400/400',
  presenters: 'Djo, Little Mix, Gracie Abrams and more',
  isLive: true,
};

export const UP_NEXT_SHOW: RadioShow = {
  id: '2',
  title: 'Radio 1 Pop Anthems',
  description: "Matt Hallsworth's spinning nothing but feelgood vibes and absolute tunes.",
  startTime: '18:00',
  endTime: '19:00',
  imageUrl: 'https://picsum.photos/seed/radio2/100/100',
  isLive: false,
};