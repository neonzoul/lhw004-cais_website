/*
 * Keyed gallery data for CAIS R4 review pages.
 * Order is intentional: the three homepage triggers resolve to items 5, 2 and 3
 * in this initial order. The gallery resolves cards by key, not by array index.
 */
(function () {
  'use strict';

  var items = [
    {
      key: 'outdoor_friends',
      title: 'Belonging · friendship outdoors',
      src: '/lhw004-cais_website/static/assets/outdoor-friends.jpg',
      alt: 'Two CAIS children walking hand in hand outdoors',
      description: 'Belonging — friendships and shared exploration help children feel part of the group.'
    },
    {
      key: 'nature_collage',
      title: 'Nature becomes material for thinking.',
      src: '/lhw004-cais_website/static/assets/nature-collage.jpg',
      alt: 'Children creating artwork with leaves',
      description: 'Observation moves into language, design and creative choices.'
    },
    {
      key: 'mindfulness_circle',
      title: 'Mindful moments support attention.',
      src: '/lhw004-cais_website/static/assets/mindfulness-circle.jpg',
      alt: 'CAIS children sitting together during a calm group moment',
      description: 'Children practise noticing themselves and listening to others.'
    },
    {
      key: 'classroom_roleplay',
      title: 'Imagination · role play',
      src: '/lhw004-cais_website/static/assets/classroom-roleplay.jpg',
      alt: 'Child-sized wooden role-play kitchen',
      description: 'Role play — a child-sized kitchen invites language, sequencing, collaboration and imaginative problem-solving.'
    },
    {
      key: 'smile_learning',
      title: 'Confidence grows through participation.',
      src: '/lhw004-cais_website/static/assets/smile-learning.jpg',
      alt: 'A smiling CAIS child taking part in a classroom activity',
      description: 'A child feels ready to contribute when the environment feels safe.'
    },
    {
      key: 'parent_community',
      title: 'Community · families together',
      src: '/lhw004-cais_website/static/assets/parent-community.jpg',
      alt: 'CAIS families and school community gathered together',
      description: 'Community — school and family relationships create continuity around each child.'
    },
    {
      key: 'welcome_team',
      title: 'Care · a welcoming environment',
      src: '/lhw004-cais_website/static/assets/welcome-team.jpg',
      alt: 'CAIS team members welcoming families at the entrance',
      description: 'Welcome — people and environment shape a family’s first impression of care and readiness.'
    },
    {
      key: 'classroom_table',
      title: 'Classroom',
      src: '/lhw004-cais_website/static/assets/classroom-table.jpg',
      alt: 'A round table and open shelves in a CAIS classroom',
      description: 'Open shelves and a round table for learning together.'
    },
    {
      key: 'campus_garden',
      title: 'Garden',
      src: '/lhw004-cais_website/static/assets/campus-garden.jpg',
      alt: 'A garden lawn and wooden playhouse at CAIS',
      description: 'A lawn, trees and a wooden playhouse.'
    },
    {
      key: 'hero_playground',
      title: 'Playground',
      src: '/lhw004-cais_website/static/assets/hero-playground.jpg',
      alt: 'Wooden play structures and swings on the CAIS school lawn',
      description: 'Climbing frames, swings and log beams.'
    }
  ].map(function (item) {
    return Object.freeze(item);
  });

  window.CAIS_GALLERY_DATA = Object.freeze({
    source: 'seed',
    items: Object.freeze(items)
  });
})();
