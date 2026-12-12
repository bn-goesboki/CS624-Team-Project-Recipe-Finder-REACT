// Owner: Brandon
// First screen of the Home tab

import React from 'react'
import { View, Text, StyleSheet, ScrollView } from 'react-native'

import RecipeContext from '../RecipeContext'
import RecipeCard from '../components/RecipeCard'
import Button from '../components/Button'
import { colors } from '../theme'
import CenterMessage from '../components/CenterMessage'

// Home screen
export default class Home extends React.Component {
  static contextType = RecipeContext   // gives this.context.recipes

  // open a recipe — use code from 6.2 Cities.js navigate(item)
  navigate = (item) => {
    this.props.navigation.navigate('RecipeDetails', {
      recipeId: item.id,
      recipeName: item.name
    })
  }

    // switch tabs (chapter 6.2 Cities.js goToTab); tab names are in src/index.js
  goToTab = (tabName) => {
    this.props.navigation.navigate(tabName)
  }

  render() {
    const { recipes } = this.context
    const featured = recipes.slice(0, 3)

    return (
      <ScrollView style={styles.container}>
        <Text style={styles.heading}>Recipe Finder</Text>
        <Text style={styles.intro}>
          Search recipes, view ingredients and steps, save favorites, and build a shopping list.
        </Text>

        <Button title='Search Recipes' onPress={() => this.goToTab('SearchTab')} />
        <Button title='My Favorites' onPress={() => this.goToTab('FavoritesTab')} />

        <Text style={styles.sectionTitle}>Featured</Text>
        {!featured.length && <CenterMessage message='No recipes yet' />}
        {
          featured.map((item) => (
            <RecipeCard key={item.id} recipe={item} onPress={() => this.navigate(item)} />
          ))
        }
      </ScrollView>
    )
  }
}

const styles = StyleSheet.create({  //play with styles later
  container: {
    flex: 1,
    backgroundColor: colors.background
  },
  heading: {
    color: colors.primary,
    fontSize: 40,
    marginTop: 20,
    alignSelf: 'center'
  },
  intro: {
    color: colors.subtext,
    textAlign: 'center',
    margin: 10
  },
  sectionTitle: {
    fontSize: 22,
    marginTop: 10,
    marginLeft: 10
  }
})
