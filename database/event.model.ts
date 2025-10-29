import mongoose, { Document, Schema, Model } from 'mongoose';

// TypeScript interface for Event document
export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Event schema definition
const EventSchema = new Schema<IEvent>({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  slug: {
    type: String,
    unique: true,
    index: true
  },
  description: {
    type: String,
    required: [true, 'Event description is required'],
    trim: true
  },
  overview: {
    type: String,
    required: [true, 'Event overview is required'],
    trim: true
  },
  image: {
    type: String,
    required: [true, 'Event image is required']
  },
  venue: {
    type: String,
    required: [true, 'Event venue is required'],
    trim: true
  },
  location: {
    type: String,
    required: [true, 'Event location is required'],
    trim: true
  },
  date: {
    type: String,
    required: [true, 'Event date is required']
  },
  time: {
    type: String,
    required: [true, 'Event time is required']
  },
  mode: {
    type: String,
    required: [true, 'Event mode is required'],
    enum: ['online', 'offline', 'hybrid'],
    lowercase: true
  },
  audience: {
    type: String,
    required: [true, 'Target audience is required'],
    trim: true
  },
  agenda: {
    type: [String],
    required: [true, 'Event agenda is required'],
    validate: {
      validator: (agenda: string[]) => agenda.length > 0,
      message: 'At least one agenda item is required'
    }
  },
  organizer: {
    type: String,
    required: [true, 'Event organizer is required'],
    trim: true
  },
  tags: {
    type: [String],
    required: [true, 'Event tags are required'],
    validate: {
      validator: (tags: string[]) => tags.length > 0,
      message: 'At least one tag is required'
    }
  }
}, {
  timestamps: true // Automatically manage createdAt and updatedAt
});

// Pre-save hook for slug generation and data normalization
EventSchema.pre<IEvent>('save', async function(next) {
  try {
    // Generate slug only if title is modified or document is new
    if (this.isModified('title') || this.isNew) {
      const baseSlug = this.title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
        .replace(/\s+/g, '-') // Replace spaces with hyphens
        .replace(/-+/g, '-') // Replace multiple hyphens with single
        .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
        .trim();

      // Ensure slug uniqueness
      let uniqueSlug = baseSlug;
      let counter = 1;
      
      while (await mongoose.models.Event?.findOne({ slug: uniqueSlug, _id: { $ne: this._id } })) {
        uniqueSlug = `${baseSlug}-${counter}`;
        counter++;
      }
      
      this.slug = uniqueSlug;
    }

    // Normalize date to ISO format if it's a valid date string
    if (this.isModified('date')) {
      const parsedDate = new Date(this.date);
      if (isNaN(parsedDate.getTime())) {
        throw new Error('Invalid date format. Please provide a valid date.');
      }
      this.date = parsedDate.toISOString().split('T')[0]; // YYYY-MM-DD format
    }

    // Normalize time format to HH:MM
    if (this.isModified('time')) {
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (!timeRegex.test(this.time)) {
        // Try to parse common time formats
        const timeStr = this.time.toLowerCase().replace(/\s/g, '');
        const match = timeStr.match(/^(\d{1,2}):?(\d{2})?\s*(am|pm)?$/);
        
        if (match) {
          let hours = parseInt(match[1]);
          const minutes = match[2] ? parseInt(match[2]) : 0;
          const period = match[3];
          
          if (period === 'pm' && hours !== 12) hours += 12;
          if (period === 'am' && hours === 12) hours = 0;
          
          this.time = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
        } else {
          throw new Error('Invalid time format. Please use HH:MM format.');
        }
      }
    }

    next();
  } catch (error) {
    next(error as Error);
  }
});

// Create and export the Event model
const Event: Model<IEvent> = mongoose.models.Event || mongoose.model<IEvent>('Event', EventSchema);

export default Event;