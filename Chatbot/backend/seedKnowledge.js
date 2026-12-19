const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Knowledge = require('./models/Knowledge');
const hknKnowledge = require('./hknKnowledge');

dotenv.config();

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI_CHATBOT);
    await Knowledge.deleteMany({});
    await Knowledge.insertMany(
      hknKnowledge.map(({ intent, utterances, answers, category }) => ({
        intent,
        utterances,
        answers,
        category,
      }))
    );
    console.log(`Seeded ${hknKnowledge.length} HKN Sarsa knowledge entries.`);
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
