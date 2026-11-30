import mongoose, {Schema} from 'mongoose';

export interface IUser{
  name?: string,
  email: string,
  password: string,
}

const userSchema = new Schema<IUser>({
  name: {type: String, trim: true},
  email: {type: String, required: true, unique: true, lowercase: true, index: true},
  password: {type: String, required: true},
}, { timestamps: true });

const User = mongoose.model<IUser>('User', userSchema);
export default User;