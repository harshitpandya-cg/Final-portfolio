import aboutEvent from '../assets/about-event.jpg';
import aboutOutdoor from '../assets/about-outdoor.jpg';
import aboutCar from '../assets/about-car.jpg';

/**
 * @typedef {Object} AboutPhoto
 * @property {string} src
 * @property {string} alt
 * @property {string} caption
 * @property {string} focus
 */

/** @type {AboutPhoto[]} */
export const ABOUT_PHOTOS = [
  {
    src: aboutEvent,
    alt: 'Harshit wearing a black shirt at a technology and business event with an event venue and attendees in the background',
    caption: 'EVENT MOMENT',
    focus: '50% 35%',
  },
  {
    src: aboutOutdoor,
    alt: 'Harshit wearing a denim jacket outdoors beneath flowering trees',
    caption: 'OUTDOOR PORTRAIT',
    focus: '50% 45%',
  },
  {
    src: aboutCar,
    alt: 'Harshit wearing a checked shirt in front of a blue vintage car',
    caption: 'PERSONAL PORTRAIT',
    focus: '50% 45%',
  },
];
