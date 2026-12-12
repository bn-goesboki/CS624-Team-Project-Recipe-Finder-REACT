// Brandon
// Shared data channel that replaces chapter 6.2 screenProps

import React from 'react'

const RecipeContext = React.createContext({
  recipes: [], // array innit = empty
  favorites: [], // array innit = empty
  shoppingList: [], // array innit = empty
  toggleFavorite: () => {}, // function is null
  isFavorite: () => false, // start with false because user will have to select it first
  addIngredients: () => {},
  togglePurchased: () => {},
  removeIngredient: () => {},
  editIngredient: () => {},
  clearShoppingList: () => {}
})

export default RecipeContext
