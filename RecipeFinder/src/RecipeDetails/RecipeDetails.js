// Owner: Enzo/Brandon
// Reads recipeId from route params, looks the recipe up in context, shows its details.

import React from 'react'
import { ScrollView, View, Text, Image, StyleSheet } from 'react-native'

import RecipeContext from '../RecipeContext'
import Button from '../components/Button'
import CenterMessage from '../components/CenterMessage'
import { colors } from '../theme'

export default class RecipeDetails extends React.Component {
  static contextType = RecipeContext // recipes, toggleFavorite, isFavorite, addIngredients

  state = { addedToList: false }

  addToShoppingList = (recipe) => {
    this.context.addIngredients(recipe.ingredients) // duplicates are skipped in App.js
    this.setState({ addedToList: true })
  }

  render() {
    const { recipeId } = this.props.route.params ?? {}
    const { recipes, toggleFavorite, isFavorite } = this.context
    const recipe = recipes.find((r) => r.id === recipeId)

    if (!recipe) {
      return <CenterMessage message='Recipe not found' />
    }

    const favorite = isFavorite(recipe.id)

    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {recipe.image ? <Image source={recipe.image} style={styles.image} /> : null}

        <Text style={styles.name}>{recipe.name}</Text>
        <Text style={styles.info}>{recipe.category} · {recipe.prepTime}</Text>

        <Button
          title={favorite ? '★ Remove from Favorites' : '☆ Add to Favorites'}
          onPress={() => toggleFavorite(recipe.id)}
        />
        <Button
          title={this.state.addedToList ? '✓ Added to Shopping List' : 'Add Ingredients to Shopping List'}
          onPress={() => this.addToShoppingList(recipe)}
        />

        <Text style={styles.sectionTitle}>Ingredients</Text>
        {recipe.ingredients.map((ing, i) => (
          <View key={`ing-${i}`} style={styles.row}>
            <Text style={styles.amount}>{ing.amount}</Text>
            <Text style={styles.rowText}>{ing.name}</Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Instructions</Text>
        {recipe.instructions.map((step, i) => (
          <View key={`step-${i}`} style={styles.row}>
            <Text style={styles.stepNumber}>{i + 1}.</Text>
            <Text style={styles.rowText}>{step}</Text>
          </View>
        ))}
      </ScrollView>
    )
  }
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 30 },
  image: { width: '100%', height: 220 },
  name: { fontSize: 26, margin: 10, marginBottom: 2 },
  info: { color: colors.subtext, marginHorizontal: 10 },
  sectionTitle: {
    fontSize: 20,
    color: colors.primary,
    marginTop: 15,
    marginHorizontal: 10,
    paddingBottom: 4,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary
  },
  row: { flexDirection: 'row', paddingHorizontal: 10, paddingTop: 8 },
  amount: { width: 90, color: colors.subtext },
  stepNumber: { width: 24, fontWeight: 'bold' },
  rowText: { flex: 1 }
})
