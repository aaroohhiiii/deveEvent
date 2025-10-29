import mongoose, { Document, Schema, Model } from 'mongoose';

// TypeScript interface for Booking document
export interface IBooking extends Document {
  eventId: mongoose.Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

// Booking schema definition
const BookingSchema = new Schema<IBooking>({
  eventId: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
    required: [true, 'Event ID is required'],
    index: true // Index for faster queries
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
    validate: {
      validator: function(email: string) {
        // Email validation regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
      },
      message: 'Please provide a valid email address'
    }
  }
}, {
  timestamps: true // Automatically manage createdAt and updatedAt
});

// Pre-save hook to validate that the referenced event exists
BookingSchema.pre<IBooking>('save', async function(next) {
  try {
    // Only validate eventId if it's modified or document is new
    if (this.isModified('eventId') || this.isNew) {
      const Event = mongoose.models.Event;
      
      if (!Event) {
        throw new Error('Event model not found. Make sure Event model is imported.');
      }
      
      const eventExists = await Event.findById(this.eventId);
      
      if (!eventExists) {
        throw new Error(`Event with ID ${this.eventId} does not exist`);
      }
    }
    
    next();
  } catch (error) {
    next(error as Error);
  }
});

// Compound index to prevent duplicate bookings for the same email and event
BookingSchema.index({ eventId: 1, email: 1 }, { unique: true });

// Create and export the Booking model
const Booking: Model<IBooking> = mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);

export default Booking;