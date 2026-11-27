import type { Book, Topic } from '../types/book';
import { generateId, sanitizeImageUrl } from '../utils/security';

export const TOPICS: Topic[] = [
  { name: 'Fiction', q: 'Fiction' },
  { name: 'Science', q: 'Science' },
  { name: 'History', q: 'History' },
  { name: 'Technology', q: 'Technology' },
  { name: 'Business', q: 'Business' },
  { name: 'Self-Help', q: 'Self-Help' },
  { name: 'Biography', q: 'Biography' },
  { name: 'Religion', q: 'Religion' },
  { name: 'Romance', q: 'Romance' },
  { name: 'Mystery & Thriller', q: 'Mystery & Thriller' },
  { name: 'Health & Fitness', q: 'Health & Fitness' },
  { name: 'Kids', q: 'Kids' },
  { name: 'Back to School', q: 'Back to School' },
  { name: 'Stationery', q: 'Stationery' },
  { name: 'Office Furniture', q: 'Office Furniture' },
];

type RawBookTuple = [string, string, number, string, string, number?, string?];

const BOOKS: Record<string, RawBookTuple[]> = {
  Fiction: [
    ['To Kill a Mockingbird', 'Harper Lee', 1960, '9780061120084', 'A young girl in the American South watches her lawyer father defend a Black man falsely accused of a crime.'],
    ['1984', 'George Orwell', 1949, '9780451524935', 'In a world of constant surveillance, one man begins to question the Party and its control over truth.'],
    ['The Great Gatsby', 'F. Scott Fitzgerald', 1925, '9780743273565', 'A mysterious millionaire’s pursuit of a lost love exposes the hollow side of the American Dream.'],
    ['Pride and Prejudice', 'Jane Austen', 1813, '9780141439518', 'Elizabeth Bennet and Mr. Darcy must overcome pride and first impressions in Regency England.'],
    ['The Alchemist', 'Paulo Coelho', 1988, '9780062315007', 'A shepherd boy travels from Spain to Egypt in search of treasure and finds his purpose along the way.'],
    ['Things Fall Apart', 'Chinua Achebe', 1958, '9780385474542', 'A proud Igbo leader’s life unravels as colonial rule and Christianity arrive in his Nigerian village.'],
  ],
  Science: [
    ['A Brief History of Time', 'Stephen Hawking', 1988, '9780553380163', 'A clear tour of black holes, the Big Bang and the nature of time for general readers.'],
    ['Cosmos', 'Carl Sagan', 1980, '9780345539434', 'A sweeping journey through the universe and humanity’s long effort to understand it.'],
    ['The Selfish Gene', 'Richard Dawkins', 1976, '9780198788607', 'Evolution seen from the gene’s point of view, and how it shapes behavior and culture.'],
    ['Astrophysics for People in a Hurry', 'Neil deGrasse Tyson', 2017, '9780393609394', 'Big questions about the cosmos, explained in short chapters you can read in a sitting.'],
    ['The Gene', 'Siddhartha Mukherjee', 2016, '9781476733524', 'The story of the gene, from Mendel’s peas to modern genetic medicine.'],
    ['Silent Spring', 'Rachel Carson', 1962, '9780618249060', 'The landmark book that exposed the dangers of pesticides and launched the environmental movement.'],
  ],
  History: [
    ['Sapiens', 'Yuval Noah Harari', 2011, '9780062316110', 'A short history of humankind, from early foragers to the modern age of science and technology.'],
    ['Guns, Germs, and Steel', 'Jared Diamond', 1997, '9780393354324', 'Why some societies came to dominate others: geography, farming and disease over 13,000 years.'],
    ['The Diary of a Young Girl', 'Anne Frank', 1947, '9780553296983', 'A teenager’s diary written while hiding with her family in Amsterdam during World War II.'],
    ['A People’s History of the United States', 'Howard Zinn', 1980, '9780062397348', 'American history told from the perspective of workers, women and marginalized groups.'],
    ['Homo Deus', 'Yuval Noah Harari', 2015, '9780062464316', 'A look at where humanity may be heading as technology reshapes life, work and belief.'],
    ['SPQR', 'Mary Beard', 2015, '9781631492228', 'A fresh history of ancient Rome, from its legendary beginnings to the height of empire.'],
  ],
  Technology: [
    ['Clean Code', 'Robert C. Martin', 2008, '9780132350884', 'A handbook of practical habits for writing code that is readable and easy to maintain.'],
    ['The Pragmatic Programmer', 'Andrew Hunt & David Thomas', 1999, '9780135957059', 'Timeless advice on craft, tools and mindset for working programmers.'],
    ['Eloquent JavaScript', 'Marijn Haverbeke', 2011, '9781593279509', 'A modern introduction to JavaScript and programming, with exercises and projects.'],
    ['JavaScript: The Good Parts', 'Douglas Crockford', 2008, '9780596517748', 'A focused guide to the best features of JavaScript and how to avoid the bad ones.'],
    ['Introduction to Algorithms', 'Thomas H. Cormen et al.', 1990, '9780262033848', 'The standard university reference on algorithms and data structures.'],
    ['The Phoenix Project', 'Gene Kim, Kevin Behr & George Spafford', 2013, '9781942788294', 'A novel about rescuing a failing IT project with DevOps principles.'],
  ],
  Business: [
    ['Rich Dad Poor Dad', 'Robert T. Kiyosaki', 1997, '9781612680194', 'Two views of money, and how to make assets, not just income, work for you.'],
    ['Zero to One', 'Peter Thiel', 2014, '9780804139298', 'Notes on building companies that create something new instead of copying what exists.'],
    ['The Lean Startup', 'Eric Ries', 2011, '9780307887894', 'A method for launching products faster by testing ideas with real customers.'],
    ['Good to Great', 'Jim Collins', 2001, '9780066620992', 'Research into why some companies make a lasting leap in performance and others don’t.'],
    ['Think and Grow Rich', 'Napoleon Hill', 1937, '9781585424337', 'A classic on mindset, persistence and the habits behind financial success.'],
    ['The Psychology of Money', 'Morgan Housel', 2020, '9780857197689', 'Short stories about how behavior, more than knowledge, drives financial outcomes.'],
  ],
  'Self-Help': [
    ['Atomic Habits', 'James Clear', 2018, '9780735211292', 'A practical system for building good habits and breaking bad ones through small changes.'],
    ['The 7 Habits of Highly Effective People', 'Stephen R. Covey', 1989, '9781982137274', 'Seven principles for personal effectiveness, built on character and priorities.'],
    ['How to Win Friends and Influence People', 'Dale Carnegie', 1936, '9780671027032', 'Timeless advice on getting along with people and building real influence.'],
    ['Mindset', 'Carol S. Dweck', 2006, '9780345472328', 'How believing that abilities can grow changes the way we learn and succeed.'],
    ['Deep Work', 'Cal Newport', 2016, '9781455586691', 'Why focused, distraction-free work is a rare skill and how to build it.'],
    ['The Power of Now', 'Eckhart Tolle', 1997, '9781577314806', 'A guide to living in the present moment and freeing yourself from constant worry.'],
  ],
  Biography: [
    ['Long Walk to Freedom', 'Nelson Mandela', 1994, '9780316548182', 'Mandela’s own story, from a village childhood to prison to the presidency of South Africa.'],
    ['Steve Jobs', 'Walter Isaacson', 2011, '9781451648539', 'The life and work of Apple’s co-founder, based on dozens of interviews.'],
    ['Becoming', 'Michelle Obama', 2018, '9781524763138', 'A memoir of her childhood in Chicago, her career and her years as First Lady.'],
    ['Born a Crime', 'Trevor Noah', 2016, '9780399588198', 'Stories from growing up in apartheid-era South Africa, told with humor and heart.'],
    ['Educated', 'Tara Westover', 2018, '9780399590528', 'A memoir of a girl raised off the grid who taught herself enough to reach university.'],
    ['Elon Musk', 'Ashlee Vance', 2015, '9780062301239', 'A biography of the entrepreneur behind Tesla and SpaceX.'],
  ],
  Religion: [
    ['The Case for Christ', 'Lee Strobel', 1998, '9780310345862', 'A former journalist investigates the evidence for the claims of Christianity.'],
    ['Mere Christianity', 'C. S. Lewis', 1952, '9780060652920', 'Lewis explains the core beliefs of the Christian faith in plain language.'],
    ['The Purpose Driven Life', 'Rick Warren', 2002, '9780310337508', 'A 40-day devotional on finding meaning and purpose through faith.'],
    ['The Prophet', 'Kahlil Gibran', 1923, '9780394404288', 'Poetic essays on love, work, joy and sorrow, spoken by a wise traveler.'],
    ['A History of God', 'Karen Armstrong', 1993, '9780345384560', 'How Judaism, Christianity and Islam have understood God over four thousand years.'],
    ['The Screwtape Letters', 'C. S. Lewis', 1942, '9780060652883', 'A senior devil’s letters to his nephew reveal the everyday tactics of temptation.'],
  ],
  Romance: [
    ['Outlander', 'Diana Gabaldon', 1991, '9780440212560', 'A nurse is swept from 1945 to 18th-century Scotland and into an unexpected love.'],
    ['Me Before You', 'Jojo Moyes', 2012, '9780143124542', 'A young woman takes a caregiving job and changes both her life and his.'],
    ['The Notebook', 'Nicholas Sparks', 1996, '9781455582877', 'An enduring love story that spans a lifetime.'],
    ['It Ends with Us', 'Colleen Hoover', 2016, '9781501110368', 'A story of love, hard choices and finding the strength to start over.'],
    ['Jane Eyre', 'Charlotte Brontë', 1847, '9780141441146', 'An orphaned governess finds love and independence, and a dark secret at Thornfield Hall.'],
    ['The Hating Game', 'Sally Thorne', 2016, '9780062439598', 'Two rival coworkers trade barbs, and then something else, in this romantic comedy.'],
  ],
  'Mystery & Thriller': [
    ['The Girl with the Dragon Tattoo', 'Stieg Larsson', 2005, '9780307454546', 'A journalist and a hacker dig into a decades-old disappearance in a powerful Swedish family.'],
    ['Gone Girl', 'Gillian Flynn', 2012, '9780307588371', 'On their anniversary, a wife vanishes and her husband becomes the prime suspect.'],
    ['And Then There Were None', 'Agatha Christie', 1939, '9780062073488', 'Ten strangers on an island are killed off one by one.'],
    ['The Da Vinci Code', 'Dan Brown', 2003, '9780307474278', 'A murder at the Louvre sets off a race through art, history and secret societies.'],
    ['The Silent Patient', 'Alex Michaelides', 2019, '9781250301697', 'A woman stops speaking after a shocking crime, and her therapist is determined to find out why.'],
    ['Murder on the Orient Express', 'Agatha Christie', 1934, '9780062693662', 'Detective Hercule Poirot investigates a murder aboard a snowbound train.'],
  ],
  'Health & Fitness': [
    ['Why We Sleep', 'Matthew Walker', 2017, '9781501144318', 'The science of sleep and why good rest matters for health, memory and mood.'],
    ['The Body Keeps the Score', 'Bessel van der Kolk', 2014, '9780143127741', 'How trauma affects the body and brain, and the paths to recovery.'],
    ['Can’t Hurt Me', 'David Goggins', 2018, '9781544507873', 'A former Navy SEAL’s story of building mental toughness.'],
    ['Born to Run', 'Christopher McDougall', 2009, '9780307279187', 'A hidden tribe of ultra-runners and the case for how humans are built to run.'],
    ['How Not to Die', 'Michael Greger', 2015, '9781250066114', 'Evidence-based advice on how diet can prevent and reverse common diseases.'],
    ['Outlive', 'Peter Attia', 2023, '9780593236598', 'A guide to living longer and better through exercise, nutrition and sleep.'],
  ],
  Kids: [
    ["Charlotte's Web", 'E. B. White', 1952, '9780064400558', 'A gentle story of friendship between a pig named Wilbur and a thoughtful spider named Charlotte.'],
    ['The Very Hungry Caterpillar', 'Eric Carle', 1969, '9780399226908', 'A colorful counting adventure following a caterpillar through a week of delicious discoveries.'],
    ['Matilda', 'Roald Dahl', 1988, '9780142410370', 'A brilliant young reader discovers courage, friendship and a surprising gift.'],
    ['Where the Wild Things Are', 'Maurice Sendak', 1963, '9780060254926', 'Max sails to an island of wild creatures and finds his way home again.'],
    ['The Gruffalo', 'Julia Donaldson', 1999, '9780142403877', 'A clever mouse invents a monster to outsmart the animals in the deep dark wood.'],
  ],
  'Back to School': [
    ['Scientific Calculator', 'Legacy Learning', 2026, '9780000000031', 'A reliable calculator for school arithmetic, algebra, trigonometry and science work.'],
    ['Hardcover Study Book', 'Legacy Press', 2026, '9780000000032', 'A durable hardcover notebook for lessons, revision notes and classroom work.'],
    ['Mathematical Set', 'Legacy Learning', 2026, '9780000000033', 'A complete geometry set with ruler, compass, protractor and set squares.'],
    ['Drawing Set', 'Legacy Arts', 2026, '9780000000034', 'Pencils, eraser, sharpener and essential tools for school drawing projects.'],
    ['School Pen Pack', 'Legacy Stationery', 2026, '9780000000035', 'Smooth blue and black pens for everyday writing, homework and exams.'],
    ['Student Backpack', 'Legacy Learning', 2026, '9780000000036', 'A practical school bag with room for books, stationery and a lunch box.'],
  ],
  Stationery: [
    ['Plain Paper Pack', 'Legacy Stationery', 2026, '9780000000011', 'Smooth plain paper for printing, writing, crafts and classroom projects.'],
    ["The Writer's Notebook", 'Legacy Stationery', 2026, '9780000000012', 'A durable notebook made for drafts, sketches, lists and creative thinking.'],
    ['Drawing Board', 'Legacy Arts', 2026, '9780000000013', 'A firm portable drawing board for technical drawing, sketches and art practice.'],
    ['Classic Desk Set', 'Legacy Stationery', 2026, '9780000000014', 'A practical collection of notebooks, bookmarks and writing tools for your desk.'],
  ],
  'Office Furniture': [
    ['Ergonomic Office Chair', 'Legacy Office', 2026, '9780000000021', 'A supportive adjustable chair designed for comfortable focused work.'],
    ['Office Table', 'Legacy Office', 2026, '9780000000022', 'A sturdy work table with a clean surface for computers, paperwork and meetings.'],
    ['Filing Cabinet', 'Legacy Office', 2026, '9780000000023', 'Organize documents and supplies with a compact office filing cabinet.'],
    ['Office Bookshelf', 'Legacy Office', 2026, '9780000000024', 'Open shelving for office books, files, reference materials and décor.'],
  ],
};

export const CURRENCY = 'K';
const PRICE_POINTS = [9.99, 11.99, 12.99, 14.99, 15.99, 17.99, 19.99, 24.99];
export const LIB_KEY = 'legacy-books-v2';

// Cache failed remote cover URLs across views so missing Open Library covers aren't re-requested.
export const failedCoverUrls = new Set<string>();

export function formatMoney(n: number): string {
  const value = Number(n) || 0;
  return CURRENCY + value.toFixed(2);
}

// Synthetic SKUs (97800000000xx) used for non-book items should not trigger 404 requests to Open Library.
export function isSyntheticSku(isbn: string): boolean {
  return /^9780{7}/.test(isbn);
}

export function coverURL(isbn: string, big: boolean): string {
  if (!isbn || isSyntheticSku(isbn) || !/^(97[89]\d{10}|\d{9}[\dXx])$/.test(isbn)) {
    return '';
  }
  return `https://covers.openlibrary.org/b/isbn/${isbn}${big ? '-L' : '-M'}.jpg?default=false`;
}

export function makeBook(o: {
  id?: string;
  title: string;
  author: string;
  year?: string | number;
  isbn?: string;
  description?: string;
  price?: number;
  cover?: string;
  topic: string;
}): Book {
  const isbn = String(o.isbn || '').replace(/[^0-9Xx]/g, '');
  const priceValue =
    Number(o.price) ||
    PRICE_POINTS[(parseInt(isbn.slice(-4), 10) || 0) % PRICE_POINTS.length];
  const safeCustomCover = sanitizeImageUrl(o.cover);
  return {
    id: o.id || isbn || generateId('b'),
    title: o.title.trim(),
    subtitle: '',
    authors: [o.author.trim()],
    year: String(o.year ?? '').trim(),
    isbn,
    description: (o.description || '').trim(),
    topic: o.topic,
    categories: [o.topic],
    language: 'en',
    rating: 0,
    ratingsCount: 0,
    priceValue,
    price: formatMoney(priceValue),
    buyLink: '',
    cover: safeCustomCover || coverURL(isbn, false),
    bigCover: safeCustomCover || coverURL(isbn, true),
  };
}

export function seedLibrary(): Book[] {
  const list: Book[] = [];
  Object.keys(BOOKS).forEach((topic) => {
    BOOKS[topic].forEach(([title, author, year, isbn, description, price, cover]) => {
      list.push(makeBook({ title, author, year, isbn, description, price, cover, topic }));
    });
  });
  return list;
}

export function normalizeStoredLibrary(raw: Book[]): Book[] {
  return raw.map((b) => {
    const safeCover = sanitizeImageUrl(b.cover);
    const safeBig = sanitizeImageUrl(b.bigCover);
    const isbn = String(b.isbn || '').replace(/[^0-9Xx]/g, '');
    return {
      ...b,
      price: formatMoney(b.priceValue),
      cover: safeCover && !isSyntheticSku(isbn) ? safeCover : isSyntheticSku(isbn) && safeCover.startsWith('https://covers.openlibrary.org/') ? '' : safeCover,
      bigCover: safeBig && !isSyntheticSku(isbn) ? safeBig : isSyntheticSku(isbn) && safeBig.startsWith('https://covers.openlibrary.org/') ? '' : safeBig,
    };
  });
}

export function queryLibrary(library: Book[], q: string, max = 12): Book[] {
  const topic = TOPICS.find((t) => t.name === q);
  if (topic) {
    return library.filter((b) => b.topic === topic.name).slice(0, max);
  }
  const tokens = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return library.slice(0, max);
  return library
    .filter((b) => {
      const haystack = [b.title, b.authors.join(' '), b.topic, b.isbn, b.year, b.description]
        .join(' ')
        .toLowerCase();
      return tokens.every((tok) => haystack.includes(tok));
    })
    .slice(0, max);
}
