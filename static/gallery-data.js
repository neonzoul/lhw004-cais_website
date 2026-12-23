// CAIS albums, resolved by photo key.
(function () {
  'use strict';

  var items = [{"key": "life0", "title": "Two pictures, two ideas", "description": "Classmates compare their work at the board.", "alt": "Classmates compare their work at the board.", "src": "/lhw004-cais_website/static/assets/edit/cooperate.webp"}, {"key": "life1", "title": "At the water’s edge", "description": "Children and adults explore the shoreline together.", "alt": "Children and adults explore the shoreline together.", "src": "/lhw004-cais_website/static/assets/sea-learning.jpg"}, {"key": "life2", "title": "Wai Kru", "description": "A child offers flowers to a teacher.", "alt": "A child offers flowers to a teacher.", "src": "/lhw004-cais_website/static/assets/edit/respect.webp"}, {"key": "life3", "title": "Following a line", "description": "A pupil works carefully on a drawing.", "alt": "A pupil works carefully on a drawing.", "src": "/lhw004-cais_website/static/assets/edit/focus.webp"}, {"key": "life4", "title": "On stage", "description": "Children hold up stars in a Christmas performance.", "alt": "Children hold up stars in a Christmas performance.", "src": "/lhw004-cais_website/static/assets/edit/stage.webp"}, {"key": "life5", "title": "Setting krathongs afloat", "description": "Children watch their creations float on water.", "alt": "Children watch their creations float on water.", "src": "/lhw004-cais_website/static/assets/edit/floating.webp"}, {"key": "life6", "title": "Learning Thai", "description": "A teacher and children look at a word on the classroom screen.", "alt": "A teacher and children look at a word on the classroom screen.", "src": "/lhw004-cais_website/static/assets/edit/language.webp"}, {"key": "life7", "title": "Making a krathong", "description": "Small hands shape leaves around a flower.", "alt": "Small hands shape leaves around a flower.", "src": "/lhw004-cais_website/static/assets/edit/folding.webp"}, {"key": "life8", "title": "Side by side", "description": "Two friends walk hand in hand across the grounds.", "alt": "Two friends walk hand in hand across the grounds.", "src": "/lhw004-cais_website/static/assets/outdoor-friends.jpg"}, {"key": "life9", "title": "Look what I made", "description": "A pupil holds up a colourful paper basket.", "alt": "A pupil holds up a colourful paper basket.", "src": "/lhw004-cais_website/static/assets/edit/share.webp"}, {"key": "life10", "title": "A helping hand", "description": "A family works together during the Loy Krathong workshop.", "alt": "A family works together during the Loy Krathong workshop.", "src": "/lhw004-cais_website/static/assets/edit/community.webp"}, {"key": "life11", "title": "Festival day", "description": "A child carries a krathong across the lawn.", "alt": "A child carries a krathong across the lawn.", "src": "/lhw004-cais_website/static/assets/edit/portrait.webp"}].concat([
    {
      key: 'classroom_roleplay',
      title: 'The play kitchen',
      src: '/lhw004-cais_website/static/assets/classroom-roleplay.jpg',
      alt: 'Child-sized wooden role-play kitchen',
      description: 'Taking orders and preparing pretend meals give children a chance to practise new words.'
    },
    {
      key: 'smile_learning',
      title: 'Ready to join in',
      src: '/lhw004-cais_website/static/assets/smile-learning.jpg',
      alt: 'A smiling CAIS child taking part in a classroom activity',
      description: 'A smile from across the classroom.'
    },
    {
      key: 'parent_community',
      title: 'Families at CAIS',
      src: '/lhw004-cais_website/static/assets/parent-community.jpg',
      alt: 'CAIS families and school community gathered together',
      description: 'Parents and staff come together at a school gathering.'
    },
    {
      key: 'welcome_team',
      title: 'A morning welcome',
      src: '/lhw004-cais_website/static/assets/welcome-team.jpg',
      alt: 'CAIS team members welcoming families at the entrance',
      description: 'Meet the team at the school entrance.'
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
      title: 'The playhouse',
      src: '/lhw004-cais_website/static/assets/campus-garden.jpg',
      alt: 'A garden lawn and wooden playhouse at CAIS',
      description: 'A wooden hideaway beside the swings.'
    },
    {
      key: 'hero_playground',
      title: 'Playground',
      src: '/lhw004-cais_website/static/assets/hero-playground.jpg',
      alt: 'Wooden play structures and swings on the CAIS school lawn',
      description: 'Climbing frames, swings and log beams.'
    }
  ]).map(function (item) {
    return Object.freeze(item);
  });

  window.CAIS_GALLERY_DATA = Object.freeze({
    source: 'seed',
    items: Object.freeze(items)
  });
})();
