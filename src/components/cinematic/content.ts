import { getNominationContent } from '../../content/nominationContent';
export const principles = getNominationContent('en').principles.map(([name, question, body, example], i) => ({
  name, question: question.replace('they', 'you').replace('their', 'your'), body, example,
  title: ['An act of possibility.', 'An opening, not a fortress.', 'Nothing ends with you.', 'The beginning of something else.', 'What remains when you leave?'][i],
  narrative: [
    'A fragment leaves the centre. It finds another form, and something that was dormant begins to shine. What we offer changes what becomes possible.',
    'The walls unfold. What once enclosed a single space becomes a passage into many others. Creation opens a world that protection alone cannot.',
    'One movement crosses the room. Then another. Long after the first gesture, its influence is still travelling. Our choices become part of other people’s choices.',
    'The structure begins to move under its own power. What was already here becomes the starting point for something that was not possible before.',
    'The original light recedes. The world it helped to awaken keeps moving. The measure of a contribution is also what can continue without its creator.',
  ][i],
}));
export const rays = [
  ['Me', 'Begin with the person making the choice.', 'How does your definition of success shape the way you live?'],
  ['My community', 'Every life is part of other lives.', 'What becomes possible for the people around you?'],
  ['My team', 'Individual contributions become a shared direction.', 'What can you make possible together?'],
  ['My company', 'An organization changes more than its balance sheet.', 'What does your success enable beyond your own organization?'],
  ['My country', 'The horizon expands beyond familiar ground.', 'What does progress make possible for the society you belong to?'],
  ['The whole world', 'There is no outside to our shared world.', 'What are the wider consequences of the choices we celebrate?'],
  ['Beyond our world', 'The furthest horizon invites a different question.', 'What responsibility travels with our ambition beyond Earth?'],
];
