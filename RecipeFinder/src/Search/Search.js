// Owner: Jacqueline
// Find and display recipes based on search criteria.

import React, { useContext, useState } from 'react'
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'

import RecipeContext from '../RecipeContext'
import SearchBar from './SearchBar'
import { colors } from '../theme'

// import React, { useState, useContext } from 'react' *peer review - deleted this as a duplicate from line 4
// import RecipeContext from '../RecipeContext' *peer review - deleted this as a duplicate from line 8
// import SearchBar from '../components/SearchBar'. *peer review - deleted this as a duplicate from line 9

export default function SearchScreen() {
  const [searchText, setSearchText] = useState('')
  const { recipes } = useContext(RecipeContext)
  const navigation = useNavigation()

  // Filter recipes by name or ingredient
  const filteredRecipes = recipes.filter((recipe) => {
    const keyword = searchText.trim().toLowerCase()

    const matchesName = recipe.name.toLowerCase().includes(keyword)

    const matchesIngredient = (recipe.ingredients || []).some((ingredient) => {
      const ingredientName = typeof ingredient === 'string' ? ingredient : ingredient.name || ''
      return ingredientName.toLowerCase().includes(keyword)
    })

    return matchesName || matchesIngredient
  })

  // Open the selected recipe
  const openRecipe = (recipe) => {
    navigation.navigate('RecipeDetails', {
      recipeId: recipe.id,
      recipeName: recipe.name
    })
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Find Your Recipe</Text>

      <SearchBar
        searchText={searchText}
        onSearchChange={setSearchText}
      />

      <Text style={styles.resultCount}>
        {filteredRecipes.length} recipe{filteredRecipes.length === 1 ? '' : 's'} found {/* peer review - added singular/plural handling */}
      </Text>

      <FlatList
        data={filteredRecipes}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.recipeCard}
            onPress={() => openRecipe(item)}
          >
            <Text style={styles.recipeName}>
              {item.name}
            </Text>

            <Text style={styles.category}>
              Category: {item.category}
            </Text>

            <Text style={styles.ingredients}>
              Ingredients: {(item.ingredients || []).map((ingredient) => (
                typeof ingredient === 'string' ? ingredient : ingredient.name
              )).join(', ')}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No matching recipes found.
          </Text>
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: colors.background,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  resultCount: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  recipeCard: {
    backgroundColor: colors.surface,
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
  },
  recipeName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  category: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 5,
  },
  ingredients: {
    fontSize: 14,
    color: colors.textBody,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 30,
    color: colors.textMuted,
    fontSize: 16,
  },
})
