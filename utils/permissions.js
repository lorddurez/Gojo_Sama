const { getUser } = require('../database/database');

function isMainOwner(userId) {
  const config = require('../config');
  return userId === config.ownerId;
}

function isSubOwner(userId) {
  const user = getUser(userId);
  return user && user.is_subowner === 1;
}

function isAnyOwner(userId) {
  return isMainOwner(userId) || isSubOwner(userId);
}

function getSubOwnerAllowance(userId) {
  const user = getUser(userId);
  if (!user || user.is_subowner !== 1) {
    return null;
  }
  return {
    allowance: user.sub_allowance ? BigInt(user.sub_allowance) : 0n,
    remaining: user.sub_remaining ? BigInt(user.sub_remaining) : 0n,
  };
}

function deductSubOwnerAllowance(userId, amount) {
  const user = getUser(userId);
  if (!user || user.is_subowner !== 1) {
    throw new Error('User is not a sub-owner');
  }
  const remaining = user.sub_remaining ? BigInt(user.sub_remaining) : 0n;
  if (remaining < amount) {
    throw new Error('Insufficient sub-owner allowance');
  }
  const db = require('../database/database').db;
  const newRemaining = (remaining - amount).toString();
  db.prepare('UPDATE users SET sub_remaining = ? WHERE user_id = ?').run(newRemaining, userId);
}

module.exports = {
  isMainOwner,
  isSubOwner,
  isAnyOwner,
  getSubOwnerAllowance,
  deductSubOwnerAllowance,
};
