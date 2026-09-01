//  in-memory "database" of users.

// array resets every time the server restarts.

let users = [];
let nextId = 1;

const UserModel = {
  // Find a user by their email
  findByEmail: (email) => {
    return users.find(user => user.email === email);
  },

  // Create a new user and add them to the array
  create: (userData) => {
    const newUser = {
      id: nextId++,
      name: userData.name,
      email: userData.email,
      password: userData.password, // HASHED password, never plain-text
      role: userData.role || 'client', // client, freelancer, or admin
      createdAt: new Date()
    };
    users.push(newUser);
    return newUser;
  },

  // Find a user by their id 
  findById: (id) => {
    return users.find(user => user.id === id);
  }
};

module.exports = UserModel;