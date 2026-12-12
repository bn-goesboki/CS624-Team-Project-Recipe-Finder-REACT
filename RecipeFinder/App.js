// DRI's - Team
// Brandon - used Ai to learn about async storage and implementation here.
// Additional Ai use for conventional naming of functions and camel case naming but they can be changed to whatever.


import React, { Component } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage' // save data to device, look at 6.3 for code idea

import Tabs from './src'
import RecipeContext from './src/RecipeContext'
import recipes from './src/data/recipes'

const FAVORITES_KEY = 'RecipeFinder:favorites'
const SHOPPING_LIST_KEY = 'RecipeFinder:shoppingList'

// Normalize ingredient names for duplicate checking
const normalizeIngredient = (name) =>
  name.trim().replace(/\s+/g, ' ').toLowerCase()

export default class App extends Component {
  state = {
    recipes: recipes,   // data from src/data/recipes.js
    favorites: [],      // loaded from async at start
    shoppingList: []
  }

  async componentDidMount() { // camel case naming was arbitrarily chosen by me, Brandon, to match the other functions in this file.  I don't know if it is conventional or not.
    try {
      const saved = await AsyncStorage.getItem(FAVORITES_KEY)
      if (saved) {
        const favorites = JSON.parse(saved)
        if (Array.isArray(favorites)) {
          this.setState({ favorites })
        }
      }
    } catch (e) {
      console.log('error loading favorites: ', e)
    }

    try {
      const saved = await AsyncStorage.getItem(SHOPPING_LIST_KEY)
      if (saved) {
        const shoppingList = JSON.parse(saved)
        if (Array.isArray(shoppingList)) {
          this.setState({ shoppingList })
        }
      }
    } catch (e) {
      console.log('error loading shopping list: ', e)
    }
  }

  // Owner: Vishal — write the favorites array to the device
  saveFavorites = (favorites) => { // camel case naming was arbitrarily chosen by me, Brandon, to match the other functions in this file.  I don't know if it is conventional or not.
    AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
      .catch((e) => console.log('error saving favorites: ', e))
  }

  // Owner: Vishal — add id if missing, remove id if present, then this.setState({ favorites })
  // pattern reference: PE03 toggleComplete / deleteTodo (map + filter)
  toggleFavorite = (recipeId) => { // camel case naming was arbitrarily chosen by me, Brandon, to match the other functions in this file.  I don't know if it is conventional or not.
    let favorites
    if (this.state.favorites.includes(recipeId)) {
      // already a favorite -> remove it
      favorites = this.state.favorites.filter((id) => id !== recipeId)
    } else {
      // not a favorite yet -> add it to the end
      favorites = [...this.state.favorites, recipeId]
    }
    this.setState({ favorites })
    this.saveFavorites(favorites)
  }

  // Owner: Vishal — return true when recipeId is in this.state.favorites
  isFavorite = (recipeId) => { // camel case naming was arbitrarily chosen by me, Brandon, to match the other functions in this file.  I don't know if it is conventional or not.
    return this.state.favorites.includes(recipeId)
  }

  saveShoppingList = (shoppingList) => {
    AsyncStorage.setItem(SHOPPING_LIST_KEY, JSON.stringify(shoppingList))
      .catch((e) => console.log('error saving shopping list: ', e))
  }

  updateShoppingList = (update) => {
  this.setState(
    (prevState) => ({
      shoppingList: update(prevState.shoppingList)
    }),  () => { this.saveShoppingList(this.state.shoppingList)
    }
  )
}

addIngredients = (ingredients) => {
  if (!Array.isArray(ingredients)) return
  const additions = ingredients
    .map((ingredient) => {
      const name = typeof ingredient === 'string'
        ? ingredient.trim()
        : ingredient?.name?.trim()

      if (!name) return null

      const amount = typeof ingredient === 'object'
        ? ingredient?.amount
        : null

      return {
        name: amount ? `${amount} ${name}` : name
      }
    })
    .filter(Boolean)

  this.updateShoppingList((current) => {
    const existing = new Set(
      current.map((item) =>
        normalizeIngredient(item.name)
      )
    )

    const uniqueAdditions = additions.filter((item) => {
      const normalizedName = normalizeIngredient(item.name)

      if (existing.has(normalizedName)) return false

      existing.add(normalizedName)
      return true
    })

    return [
      ...current,
      ...uniqueAdditions.map((item) => ({
        id: normalizeIngredient(item.name),
        name: item.name,
        purchased: false
      }))
    ]
  })
}

  togglePurchased = (ingredientId) => {
    this.updateShoppingList((current) => current.map((item) => (
      item.id === ingredientId ? { ...item, purchased: !item.purchased } : item
    )))
  }

  removeIngredient = (ingredientId) => {
    this.updateShoppingList((current) => current.filter((item) => item.id !== ingredientId))
  }

  editIngredient = (ingredientId, name) => {
  const trimmedName = name.trim()
  const normalizedName = normalizeIngredient(trimmedName)

  if (!trimmedName) return

  this.updateShoppingList((current) => {
    const duplicate = current.some((item) =>
      item.id !== ingredientId &&
      normalizeIngredient(item.name) === normalizedName
    )

    if (duplicate) return current

    return current.map((item) =>
      item.id === ingredientId
        ? {
            ...item,
            id: normalizedName,
            name: trimmedName
          }
        : item
    )
  })
}
  clearShoppingList = () => {
    this.updateShoppingList(() => [])
  }

  render() {
    // Owner: Brandon - confirm final value keys with team before TP03
    return (
      
      <RecipeContext.Provider // reference: chapter 6.2 screenProps was replace with this.  I am learning more about this from the react docs so don't know if this works or is correct yet.
        value={{
          recipes: this.state.recipes,
          favorites: this.state.favorites,
          shoppingList: this.state.shoppingList,
          toggleFavorite: this.toggleFavorite,
          isFavorite: this.isFavorite,
          addIngredients: this.addIngredients,
          togglePurchased: this.togglePurchased,
          removeIngredient: this.removeIngredient,
          editIngredient: this.editIngredient,
          clearShoppingList: this.clearShoppingList
        }}
      >
        <Tabs />
      </RecipeContext.Provider> // 
    )
  }
}
