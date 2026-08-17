import Counter from "../models/counter.model.js";

// Atomically returns the next value in a named sequence. $inc is a single
// atomic operation in MongoDB, so concurrent callers never see the same
// value -- unlike deriving a sequence from countDocuments(), which reads
// and writes as two separate steps and can hand out the same number twice
// under concurrent inserts.
export const getNextSequence = async (name) => {
  const counter = await Counter.findByIdAndUpdate(
    name,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return counter.seq;
};
