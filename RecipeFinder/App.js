// DRI's - Team
// App state (recipes, favorites, shopping list) and RecipeContext.Provider

import React, { Component } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage' // save data to the device (textbook 6.3)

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

  async componentDidMount() {
    try {
        const saved = await AsyncStorage.getItem(FAVORITES_KEY)
      if (saved) {
        const loaded = JSON.parse(saved)
        if (Array.isArray(loaded)) {
          this.setState((prev) => ({
            favorites: [...new Set([...loaded, ...prev.favorites])]
          }))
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
          this.setState((prev) => ({ shoppingList: [...shoppingList, ...prev.shoppingList] }))
        }
      }
    } catch (e) {
      console.log('error loading shopping list: ', e)
    }
  }

  // Owner: Vishal — write the favorites array to the device
  saveFavorites = (favorites) => {
    AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
      .catch((e) => console.log('error saving favorites: ', e))
  }

  // Owner: Vishal — add id if missing, remove id if present, then this.setState({ favorites })
  // pattern reference: PE03 toggleComplete / deleteTodo (map + filter)
  toggleFavorite = (recipeId) => {
    this.setState(
      (prev) => ({
        favorites: prev.favorites.includes(recipeId)
          ? prev.favorites.filter((id) => id !== recipeId)
          : [...prev.favorites, recipeId]
      }),
      () => this.saveFavorites(this.state.favorites)
    )
  }

  // Owner: Vishal — return true when recipeId is in this.state.favorites
  isFavorite = (recipeId) => {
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
    return (
      <RecipeContext.Provider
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
