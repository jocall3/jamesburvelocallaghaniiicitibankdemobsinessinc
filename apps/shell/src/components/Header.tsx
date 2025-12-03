import React from 'react';
import { Avatar, Box, Button, Flex, Text, Spacer } from '@chakra-ui/react'; // Assuming Chakra UI is available globally or via a shared dependency
import { useAuth } from '../hooks/useAuth'; // Assuming a shared auth hook

const Header: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <Flex
      as="header"
      align="center"
      justify="space-between"
      padding="1rem"
      bg="gray.800"
      color="white"
      boxShadow="md"
    >
      <Box>
        <Text fontSize="xl" fontWeight="bold">
          MyApp
        </Text>
      </Box>

      <Spacer />

      {user ? (
        <Flex align="center">
          <Avatar name={user.name} src={user.avatarUrl} size="md" mr="4" />
          <Box>
            <Text fontWeight="bold">{user.name}</Text>
            <Text fontSize="sm" color="gray.300">{user.email}</Text>
          </Box>
          <Button ml="4" colorScheme="red" onClick={logout}>
            Logout
          </Button>
        </Flex>
      ) : (
        <Button colorScheme="blue">
          Login
        </Button>
      )}
    </Flex>
  );
};

export default Header;