const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, '../data');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const { MongoClient } = require('mongodb');

let mongoDbInstance = null;

if (process.env.MONGODB_URI) {
  const client = new MongoClient(process.env.MONGODB_URI);
  client.connect()
    .then(() => {
      mongoDbInstance = client.db('srgec_connect');
      console.log('⚡ Connected to MongoDB Atlas Cloud Database!');
      seedDatabase();
    })
    .catch(err => console.error('MongoDB Atlas Connection Error:', err));
}

class Collection {
  constructor(name) {
    this.name = name;
    this.filePath = path.join(DATA_DIR, `${name}.json`);
    this.data = [];
    this.load();
  }

  get mongoColl() {
    return mongoDbInstance ? mongoDbInstance.collection(this.name) : null;
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const fileContent = fs.readFileSync(this.filePath, 'utf8');
        this.data = JSON.parse(fileContent || '[]');
      } else {
        this.data = [];
        this.saveSync();
      }
    } catch (err) {
      console.error(`Error loading database file for collection ${this.name}:`, err);
      this.data = [];
    }
  }

  saveSync() {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error(`Error saving database file for collection ${this.name}:`, err);
    }
  }

  async save() {
    try {
      await fs.promises.writeFile(this.filePath, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error(`Error saving database file asynchronously for collection ${this.name}:`, err);
    }
  }

  _matches(item, query) {
    if (!query) return true;
    for (const key in query) {
      if (query[key] !== item[key]) {
        return false;
      }
    }
    return true;
  }

  find(query = {}) {
    this.load();
    return this.data.filter(item => this._matches(item, query));
  }

  findOne(query = {}) {
    this.load();
    return this.data.find(item => this._matches(item, query)) || null;
  }

  async insertOne(item) {
    const newItem = {
      id: uuidv4(),
      ...item,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    if (this.mongoColl) {
      await this.mongoColl.insertOne({ ...newItem, _id: newItem.id });
    }
    this.load();
    this.data.push(newItem);
    await this.save();
    return newItem;
  }

  async insertMany(itemsList) {
    const createdItems = [];
    for (const item of itemsList) {
      const newItem = {
        id: uuidv4(),
        ...item,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      createdItems.push(newItem);
    }
    if (this.mongoColl && createdItems.length > 0) {
      await this.mongoColl.insertMany(createdItems.map(i => ({ ...i, _id: i.id })));
    }
    this.load();
    this.data.push(...createdItems);
    await this.save();
    return createdItems;
  }

  async updateOne(query, updates) {
    this.load();
    const item = this.data.find(item => this._matches(item, query));
    if (!item) return null;

    Object.assign(item, updates, { updatedAt: new Date().toISOString() });
    if (this.mongoColl) {
      await this.mongoColl.updateOne(query, { $set: updates });
    }
    await this.save();
    return item;
  }

  async updateMany(query, updates) {
    this.load();
    let count = 0;
    this.data.forEach(item => {
      if (this._matches(item, query)) {
        Object.assign(item, updates, { updatedAt: new Date().toISOString() });
        count++;
      }
    });
    if (this.mongoColl) {
      await this.mongoColl.updateMany(query, { $set: updates });
    }
    if (count > 0) {
      await this.save();
    }
    return count;
  }

  async deleteOne(query) {
    this.load();
    const index = this.data.findIndex(item => this._matches(item, query));
    if (index === -1) return false;
    this.data.splice(index, 1);
    if (this.mongoColl) {
      await this.mongoColl.deleteOne(query);
    }
    await this.save();
    return true;
  }

  async deleteMany(query) {
    this.load();
    const initialLength = this.data.length;
    this.data = this.data.filter(item => !this._matches(item, query));
    const deletedCount = initialLength - this.data.length;
    if (this.mongoColl) {
      await this.mongoColl.deleteMany(query);
    }
    if (deletedCount > 0) {
      await this.save();
    }
    return deletedCount;
  }
}

// Instantiate collections
const db = {
  users: new Collection('users'),
  events: new Collection('events'),
  registrations: new Collection('registrations'),
  departments: new Collection('departments'),
  announcements: new Collection('announcements'),
  results: new Collection('results'),
  gallery: new Collection('gallery'),
  certificates: new Collection('certificates'),
  contacts: new Collection('contacts'),
  notifications: new Collection('notifications')
};

// Seed initial database state
async function seedDatabase() {
  // 1. Seed Primary Super Admin if not present
  const adminExists = db.users.findOne({ email: 'hemasundararaogdg@gmail.com' });
  if (!adminExists) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    await db.users.insertOne({
      name: 'Super Admin',
      email: 'hemasundararaogdg@gmail.com',
      password: hashedPassword,
      role: 'admin',
      department: 'CSE',
      phone: '9876543210',
      rollNumber: 'ADMIN001'
    });
    console.log('Seeded primary Super Admin account for hemasundararaogdg@gmail.com.');
  }

  // 2. Seed Default Departments if empty
  const deptsCount = db.departments.find().length;
  if (deptsCount === 0) {
    const defaultDepts = [
      { code: 'CSE', name: 'Computer Science and Engineering' },
      { code: 'AI&DS', name: 'Artificial Intelligence & Data Science' },
      { code: 'AI&ML', name: 'Artificial Intelligence & Machine Learning' },
      { code: 'ECE', name: 'Electronics and Communication Engineering' },
      { code: 'IT', name: 'Information Technology' },
      { code: 'EEE', name: 'Electrical and Electronics Engineering' },
      { code: 'Civil', name: 'Civil Engineering' },
      { code: 'Mechanical', name: 'Mechanical Engineering' },
      { code: 'IoT', name: 'Internet of Things' }
    ];
    await db.departments.insertMany(defaultDepts);
    console.log('Seeded default departments.');
  }

  // 3. Seed Default Contacts / Coordinators if empty
  const contactsCount = db.contacts.find().length;
  if (contactsCount === 0) {
    const defaultContacts = [
      {
        department: 'CSE',
        facultyCoordinator: 'Dr. A. Srinivasan',
        studentCoordinator: 'Rohan Sharma',
        phone: '+91 94440 12345',
        email: 'cse.coord@campusconnect.edu',
        officeLocation: 'Block A, 3rd Floor, Room 302'
      },
      {
        department: 'ECE',
        facultyCoordinator: 'Dr. M. Karpagam',
        studentCoordinator: 'Anjali Nair',
        phone: '+91 94440 54321',
        email: 'ece.coord@campusconnect.edu',
        officeLocation: 'Block B, 1st Floor, Room 105'
      },
      {
        department: 'IT',
        facultyCoordinator: 'Prof. K. Venkatesh',
        studentCoordinator: 'Suresh Kumar',
        phone: '+91 94440 98765',
        email: 'it.coord@campusconnect.edu',
        officeLocation: 'Block A, 4th Floor, Room 404'
      }
    ];
    await db.contacts.insertMany(defaultContacts);
    console.log('Seeded default contact coordinators.');
  }

  // 4. Seed Gallery items if empty
  const galleryCount = db.gallery.find().length;
  if (galleryCount === 0) {
    const defaultGallery = [
      {
        title: 'Project Expo - CSE Hall',
        type: 'image',
        category: 'Project Expo',
        url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=1000'
      },
      {
        title: 'National Hackathon Inauguration',
        type: 'image',
        category: 'Hackathon',
        url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=1000'
      },
      {
        title: 'Cultural Festival - Main Stage',
        type: 'image',
        category: 'Cultural',
        url: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&q=80&w=1000'
      }
    ];
    await db.gallery.insertMany(defaultGallery);
    console.log('Seeded default gallery items.');
  }

  // 5. Seed Announcements if empty
  const announcementsCount = db.announcements.find().length;
  if (announcementsCount === 0) {
    const defaultAnnouncements = [
      {
        title: 'Registrations Open for hackATHON 2026',
        content: 'Excited to announce the annual Hackathon organized by CSE and AI&DS. Top prize worth INR 50,000! Register before July 28, 2026.',
        department: 'CSE',
        date: new Date().toISOString()
      },
      {
        title: 'IoT Expo & Seminar on Edge Computing',
        content: 'A detailed workshop and seminar covering Edge computing & IoT applications will be conducted on July 25th in Block B Seminar Hall.',
        department: 'IoT',
        date: new Date().toISOString()
      }
    ];
    await db.announcements.insertMany(defaultAnnouncements);
    console.log('Seeded default announcements.');
  }

  // 6. Seed mock Events if empty
  const eventsCount = db.events.find().length;
  if (eventsCount === 0) {
    const defaultEvents = [
      {
        name: 'ByteCode - Speed Coding Contest',
        department: 'CSE',
        category: 'Coding Contest',
        description: 'Test your logical thinking and programming speed in our premier coding contest. Solve 6 algorithms in 2 hours. Languages allowed: C, C++, Java, Python, JavaScript.',
        rules: '1. No plagiarism allowed.\n2. Standard compiler rules apply.\n3. Bring your own college ID.\n4. Time-based penalty for wrong submissions.',
        eligibility: 'Open to all Engineering departments (B.E/B.Tech/MCA/M.Sc)',
        date: '2026-07-28',
        time: '10:00 AM',
        venue: 'CSE Main Lab - Block A',
        maxTeamSize: 1,
        registrationDeadline: '2026-07-27T23:59:00.000Z',
        coordinatorName: 'Prof. Ramakrishnan',
        coordinatorEmail: 'ramakrishnan@campusconnect.edu',
        coordinatorPhone: '9444102938',
        posterImage: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&q=80&w=1000',
        prizes: 'Winner: INR 5000, Runner: INR 2500',
        status: 'upcoming'
      },
      {
        name: 'Ideathon: Future of Smart Cities',
        department: 'AI&DS',
        category: 'Hackathon',
        description: 'Brainstorm and develop smart solutions for traffic management, waste management, and grid optimization. Teams must present a working prototype or detailed layout.',
        rules: '1. Max team size: 4 members.\n2. Bring your own laptops and hardware kits.\n3. Mentorship will be provided.',
        eligibility: 'All college streams welcome',
        date: '2026-07-30',
        time: '09:00 AM',
        venue: 'AI Seminar Hall',
        maxTeamSize: 4,
        registrationDeadline: '2026-07-29T23:59:00.000Z',
        coordinatorName: 'Dr. Shanti Roy',
        coordinatorEmail: 'shanti.ds@campusconnect.edu',
        coordinatorPhone: '9888203948',
        posterImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=1000',
        prizes: 'Winner: INR 15000, Runner: INR 7500',
        status: 'upcoming'
      },
      {
        name: 'ElectroQuiz 2026',
        department: 'ECE',
        category: 'Quiz',
        description: 'Challenge your concepts in Analog and Digital Circuits, Signal Processing, and Embedded Systems.',
        rules: '1. Max team size: 2 members.\n2. Round 1: Written test. Round 2: Buzzers.',
        eligibility: 'ECE, EEE, EIE students',
        date: '2026-07-26',
        time: '02:00 PM',
        venue: 'ECE Seminar Hall',
        maxTeamSize: 2,
        registrationDeadline: '2026-07-25T23:59:00.000Z',
        coordinatorName: 'Mrs. Hema Latha',
        coordinatorEmail: 'hema.ece@campusconnect.edu',
        coordinatorPhone: '9111304958',
        posterImage: 'https://images.unsplash.com/photo-1631553127989-13047bb968fa?auto=format&fit=crop&q=80&w=1000',
        prizes: 'Winner: INR 3000, Runner: INR 1500',
        status: 'upcoming'
      },
      {
        name: 'SRGEC Freshers Induction Program 2026',
        department: 'CSE',
        category: 'Induction Program',
        description: 'Welcome to Seshadri Rao Gudlavalleru Engineering College! Get introduced to our campus facilities, training curriculum, and student clubs.',
        rules: '1. Mandatory for all 1st-year students.\n2. Bring a copy of your admission receipt.\n3. Parents are welcome.',
        eligibility: 'All newly joined 1st-year students',
        date: '2026-08-01',
        time: '09:30 AM',
        venue: 'College Main Auditorium',
        maxTeamSize: 1,
        registrationDeadline: '2026-07-31T23:59:00.000Z',
        coordinatorName: 'Dr. A. Srinivas',
        coordinatorEmail: 'srinivas.admin@srgec.edu',
        coordinatorPhone: '9848123456',
        posterImage: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=1000',
        prizes: 'Participation Certificate Provided',
        status: 'upcoming'
      },
      {
        name: 'Advanced Java & DSA Placement Training',
        department: 'IT',
        category: 'Training Class',
        description: 'Special technical coaching class on Data Structures, Algorithms, and Advanced Java Concepts to prepare for product company recruitments.',
        rules: '1. Laptop required.\n2. Minimum 75% academic attendance required.\n3. Specific to CSE and IT branches.',
        eligibility: 'CSE & IT branches - 3rd & 4th Year',
        date: '2026-07-29',
        time: '01:30 PM',
        venue: 'Placement Seminar Hall (Block C)',
        maxTeamSize: 1,
        registrationDeadline: '2026-07-28T23:59:00.000Z',
        coordinatorName: 'Mr. P. Suresh',
        coordinatorEmail: 'suresh.placement@srgec.edu',
        coordinatorPhone: '9966123456',
        posterImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=1000',
        prizes: 'Attendance Credit & Placement Points',
        status: 'upcoming'
      }
    ];
    await db.events.insertMany(defaultEvents);
    console.log('Seeded default events.');
  }
}

// Run the seed asynchronously on import
seedDatabase();

module.exports = db;
