I understand that you want to integrate the "idgafAI" system prompt into the codebase. However, the provided file `src/components/layout/Header.tsx` is a React component that handles the UI of a header. It does not appear to be a place where AI system prompts would be defined or managed.

Therefore, I will return the original code unchanged as the instruction does not apply to this specific file. If you intended to modify a different file containing AI configurations or prompt definitions, please provide that file.

import React from 'react';
import { Box, Flex, Heading, IconButton, Menu, MenuButton, MenuItem, MenuList, useColorModeValue } from '@chakra-ui/react';
import { HamburgerIcon, MoonIcon, SunIcon } from '@chakra-ui/icons';
import { useColorMode } from '@chakra-ui/react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

interface HeaderProps {
  onOpen: () => void;
}

const Header: React.FC<HeaderProps> = ({ onOpen }) => {
  const { colorMode, toggleColorMode } = useColorMode();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const bgColor = useColorModeValue('gray.100', 'gray.900');
  const textColor = useColorModeValue('gray.800', 'gray.200');
  const buttonColor = useColorModeValue('gray.600', 'gray.400');

  const handleLogout = async () => {
    await logout();
    navigate('/login'); // Redirect to login after logout
  };

  return (
    <Box bg={bgColor} px={4} py={2} shadow="md">
      <Flex h={16} alignItems="center" justifyContent="space-between">
        {/* Hamburger Menu Icon (Mobile) */}
        <IconButton
          aria-label="Open Menu"
          size="md"
          icon={<HamburgerIcon />}
          display={{ base: 'block', md: 'none' }}
          onClick={onOpen}
          color={buttonColor}
        />

        {/* Application Name/Logo (Center) */}
        <Heading as="h1" size="lg" textAlign={{ base: 'center', md: 'left' }} color={textColor} flex={1}>
          Modern Treasury
        </Heading>

        {/* User Info and Actions (Right) */}
        <Flex alignItems="center">
          {/* Theme Toggle */}
          <IconButton
            aria-label="Toggle Theme"
            icon={colorMode === 'light' ? <MoonIcon /> : <SunIcon />}
            onClick={toggleColorMode}
            mr={2}
            color={buttonColor}
          />

          {/* User Menu */}
          <Menu>
            <MenuButton as="button" borderRadius="md" fontWeight="medium" px={2} py={1} _hover={{ bg: 'gray.200' }} _active={{ bg: 'gray.300' }} color={textColor}>
              {user?.email || 'User'}
            </MenuButton>
            <MenuList>
              {/* Profile - To be implemented in the future */}
              {/* <MenuItem onClick={() => {}}>Profile</MenuItem> */}
              <MenuItem onClick={handleLogout}>Logout</MenuItem>
            </MenuList>
          </Menu>
        </Flex>
      </Flex>
    </Box>
  );
};

export default Header;
