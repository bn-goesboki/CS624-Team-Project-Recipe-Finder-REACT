
import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createNativeStackNavigator } from '@react-navigation/native-stack' // v7 version of createStackNavigator

import Home from './Home/Home'
import Search from './Search/Search'
import Favorites from './Favorites/Favorites'
import RecipeDetails from './RecipeDetails/RecipeDetails'
import ShoppingList from './ShoppingList/ShoppingList'

import { colors } from './theme' // color for the header and tab bar, use theme.js

// create the tabs
const Tab = createBottomTabNavigator()
const HomeStack = createNativeStackNavigator()
const SearchStack = createNativeStackNavigator()
const FavoritesStack = createNativeStackNavigator()
const ShoppingListStack = createNativeStackNavigator()

// Do a shared header style for every stack
const stackOptions = {
  headerStyle: {
    backgroundColor: colors.primary
  },
  headerTintColor: colors.headerText
}

// header title from navigate('RecipeDetails', { recipeId, recipeName })
const detailsOptions = ({ route }) => ({
  title: route.params?.recipeName ?? 'Recipe'
})

// home stacks
const HomeNav = () => (
  <HomeStack.Navigator screenOptions={stackOptions}>
    <HomeStack.Screen name='Home' component={Home} />
    <HomeStack.Screen name='RecipeDetails' component={RecipeDetails} options={detailsOptions} />
  </HomeStack.Navigator>
)

// search
const SearchNav = () => (
  <SearchStack.Navigator screenOptions={stackOptions}>
    <SearchStack.Screen name='Search' component={Search} />
    <SearchStack.Screen name='RecipeDetails' component={RecipeDetails} options={detailsOptions} />
  </SearchStack.Navigator>
)

// shopping list
const ShoppingListNav = () => (
  <ShoppingListStack.Navigator screenOptions={stackOptions}>
    <ShoppingListStack.Screen name='ShoppingList' component={ShoppingList} options={{ title: 'Shopping List' }} />
  </ShoppingListStack.Navigator>
)

// favorites
// Vishal - filled in with the same pattern as HomeNav: 'Favorites' screen + 'RecipeDetails' screen
const FavoritesNav = () => (
  <FavoritesStack.Navigator screenOptions={stackOptions}>
    <FavoritesStack.Screen name='Favorites' component={Favorites} />
    <FavoritesStack.Screen name='RecipeDetails' component={RecipeDetails} options={detailsOptions} />
  </FavoritesStack.Navigator>
)

// tab names end in 'Tab' so they do not collide with the stack screen names inside them
const Tabs = () => (
  <NavigationContainer>
    <Tab.Navigator
      screenOptions={{
        headerShown: false,                    // stacks will draw their own header.
        tabBarActiveTintColor: colors.primary
        // TODO: tab icons optional — @expo/vector-icons ships with Expo
      }}
    >
      <Tab.Screen name='HomeTab' component={HomeNav} options={{ title: 'Home' }} />
      <Tab.Screen name='SearchTab' component={SearchNav} options={{ title: 'Search' }} />
      <Tab.Screen name='FavoritesTab' component={FavoritesNav} options={{ title: 'Favorites' }} />
      <Tab.Screen name='ShoppingListTab' component={ShoppingListNav} options={{ title: 'Shopping List' }} />
    </Tab.Navigator>
  </NavigationContainer>
)

export default Tabs
