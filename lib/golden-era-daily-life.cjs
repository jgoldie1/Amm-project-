'use strict';

// Simulation clock in minutes since midnight, independent of real time.
function dailyActivity(minute, role = 'worker') {
  if (!Number.isInteger(minute) || minute < 0 || minute >= 1440) throw new RangeError('Invalid simulation minute');
  if (!['worker', 'student', 'resident'].includes(role)) throw new TypeError('Invalid role');
  if (minute < 360 || minute >= 1320) return 'sleep';
  if (minute < 420) return 'prepare';
  if (role !== 'resident' && minute < 480) return 'commute';
  if (minute < 720) return role === 'worker' ? 'work' : role === 'student' ? 'study' : 'personal';
  if (minute < 780) return 'meal';
  if (minute < 1020) return role === 'worker' ? 'work' : role === 'student' ? 'study' : 'personal';
  if (role !== 'resident' && minute < 1080) return 'commute';
  if (minute < 1140) return 'errands';
  return 'leisure';
}
module.exports = { dailyActivity };
