import mongoose, { Document, Schema } from 'mongoose'

interface IPlayer {
  name: string
  uuid: string
  profileImage: string
  ready: boolean
  winState: 'DEFEATED' | 'WINNER' | 'PLAYING'
}

interface IRoom extends Document {
  gameSessionUuid: string
  players: IPlayer[]
  currentTurn: string
  createdDate: Date
  updatedDate: Date
}

const PlayerSchema = new Schema<IPlayer>({
  name: { type: String, required: true },
  uuid: { type: String, required: true },
  profileImage: { type: String, required: true },
  ready: { type: Boolean, default: false },
  winState: { type: String, enum: ['DEFEATED', 'WINNER', 'PLAYING'], default: 'DEFEATED' }
})

const RoomSchema = new Schema<IRoom>({
  gameSessionUuid: { type: String, required: true, unique: true },
  players: [PlayerSchema],
  currentTurn: { type: String, required: true },
  createdDate: { type: Date, default: Date.now },
  updatedDate: { type: Date, default: Date.now }
})

RoomSchema.pre('save', function(next) {
  this.updatedDate = new Date()
  next()
})

const Room = mongoose.models.Room || mongoose.model<IRoom>('Room', RoomSchema)

export default Room
export type { IRoom, IPlayer }