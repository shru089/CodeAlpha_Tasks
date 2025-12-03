const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
    {
        customerName: {
            type: String,
            required: [true, 'Customer name is required'],
            trim: true,
        },
        customerPhone: {
            type: String,
            trim: true,
        },
        numberOfPeople: {
            type: Number,
            required: [true, 'Number of people is required'],
            min: [1, 'Number of people must be at least 1'],
        },
        reservationTime: {
            type: Date,
            required: [true, 'Reservation time is required'],
        },
        table: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Table',
            required: [true, 'Table is required'],
        },
        status: {
            type: String,
            enum: {
                values: ['active', 'cancelled', 'completed'],
                message: '{VALUE} is not a valid status',
            },
            default: 'active',
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Reservation', reservationSchema);
